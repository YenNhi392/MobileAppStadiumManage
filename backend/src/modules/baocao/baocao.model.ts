import { supabaseAdminClient as supabase } from '../../config/supabase.js';
import * as doanhthuModel from '../superadmin/doanhthu.model.js';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ── helpers ─────────────────────────────────────────────────── */

const pad2 = (n: number) => String(n).padStart(2, '0');

const fmtVND = (n: number) =>
  Number(n || 0).toLocaleString('vi-VN') + ' VND';

const fmtDate = (d: string | Date) => {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return `${pad2(dt.getDate())}/${pad2(dt.getMonth() + 1)}/${dt.getFullYear()}`;
};

const nextCode = (rows: any[] | null, key: string, prefix: string, pad: number) => {
  let max = 0;
  for (const r of rows ?? []) {
    const m = String(r[key]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
};

/* ── danh sách báo cáo ────────────────────────────────────── */

export async function getAll(macs?: string) {
  let q = supabase
    .from('baocaodoanhthu')
    .select('mabaocao, macs, thang, nam, tong_doanh_thu, tong_chi_phi, ngaylap, matk, linkbaocao, coso(tencs)')
    .order('ngaylap', { ascending: false });

  if (macs) q = q.eq('macs', macs);
  const { data, error } = await q;
  return { data: data ?? [], error };
}

/* ── xem trước (preview) – không lưu DB ────────────────────── */

export async function preview(macs: string, thang: number, nam: number) {
  // Lấy tổng quan
  const { data: tq, error: err1 } = await doanhthuModel.getTongQuan(macs, thang, nam);
  if (err1) return { data: null, error: err1 };

  // Lấy danh sách phiếu thuê
  const { data: phieuthue, error: err2 } = await doanhthuModel.listHoaDon({ macs, month: thang, year: nam });
  if (err2) return { data: null, error: err2 };

  // Lấy chi tiết phiếu thuê (để hiện phí thuê sân, phí thuê dụng cụ)
  const phieuThueDetail = [];
  for (const pt of (phieuthue ?? []).slice(0, 200)) {
    const { data: detail } = await doanhthuModel.getHoaDonDetail(pt.maphieuthue);
    phieuThueDetail.push(detail ?? pt);
  }

  // Lấy danh sách phiếu nhập
  const startDate = `${nam}-${pad2(thang)}-01`;
  const endDate = thang === 12 ? `${nam + 1}-01-01` : `${nam}-${pad2(thang + 1)}-01`;

  const { data: phieunhap } = await supabase
    .from('phieunhapdc')
    .select('maphieunhap, ngaynhap, tongtiennhap')
    .eq('macs', macs)
    .gte('ngaynhap', startDate)
    .lt('ngaynhap', endDate)
    .order('ngaynhap', { ascending: false });

  // Lấy tên cơ sở
  const { data: coso } = await supabase
    .from('coso')
    .select('tencs')
    .eq('macs', macs)
    .maybeSingle();

  return {
    data: {
      tenCoSo: coso?.tencs ?? macs,
      thang,
      nam,
      tongDoanhThu: tq?.doanhThu ?? 0,
      tongChiPhi: tq?.chiPhi ?? 0,
      loiNhuan: tq?.loiNhuan ?? 0,
      phieuThue: phieuThueDetail,
      phieuNhap: phieunhap ?? [],
    },
    error: null,
  };
}

/* ── tạo PDF buffer ──────────────────────────────────────── */

export async function generatePdfBuffer(macs: string, thang: number, nam: number): Promise<Buffer> {
  const { data } = await preview(macs, thang, nam);
  if (!data) throw new Error('Không lấy được dữ liệu để tạo PDF.');

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── HEADER ──
    doc.fontSize(20).text('BÁO CÁO DOANH THU VÀ CHI PHÍ', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Cơ sở: ${data.tenCoSo}`, { align: 'center' });
    doc.text(`Kỳ báo cáo: Tháng ${pad2(data.thang)} / Năm ${data.nam}`, { align: 'center' });
    doc.text(`Ngày xuất báo cáo: ${fmtDate(new Date())}`, { align: 'center' });
    doc.moveDown(1);

    // ── PHẦN 1: TỔNG DOANH THU ──
    doc.fontSize(14).text('I. TỔNG DOANH THU', { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(12).text(`Tổng doanh thu: ${fmtVND(data.tongDoanhThu)}`);
    doc.moveDown(0.5);

    // Bảng phiếu thuê
    doc.fontSize(11).text('Danh sách phiếu thuê:', { underline: false });
    doc.moveDown(0.3);

    // Header bảng
    const tableTop = doc.y;
    const col1 = 40, col2 = 140, col3 = 260, col4 = 340, col5 = 430;
    doc.fontSize(9)
      .text('Mã phiếu', col1, tableTop, { width: 95 })
      .text('Ngày lập', col2, tableTop, { width: 115 })
      .text('Thuê sân', col3, tableTop, { width: 75 })
      .text('Thuê DC', col4, tableTop, { width: 85 })
      .text('Tổng', col5, tableTop, { width: 80 });
    doc.moveDown(0.3);

    // Vẽ đường kẻ
    const lineY = doc.y;
    doc.moveTo(col1, lineY).lineTo(col5 + 80, lineY).stroke();
    doc.moveDown(0.2);

    for (const pt of data.phieuThue) {
      if (doc.y > 720) {
        doc.addPage();
      }
      const y = doc.y;
      const ngaylap = pt.ngaylap ? fmtDate(pt.ngaylap) : '';
      const thuesan = Number(pt.tongtienthuesan ?? 0);
      const thuedc = Number(pt.tongtienthuedc ?? 0);
      const tong = Number(pt.tongtienphieuthue ?? 0);

      doc.fontSize(8)
        .text(pt.maphieuthue ?? '', col1, y, { width: 95 })
        .text(ngaylap, col2, y, { width: 115 })
        .text(fmtVND(thuesan), col3, y, { width: 75 })
        .text(fmtVND(thuedc), col4, y, { width: 85 })
        .text(fmtVND(tong), col5, y, { width: 80 });
      doc.moveDown(0.3);
    }

    if (data.phieuThue.length === 0) {
      doc.fontSize(9).text('(Không có phiếu thuê nào trong kỳ này)', col1);
    }

    doc.moveDown(1);

    // ── PHẦN 2: TỔNG CHI PHÍ ──
    if (doc.y > 680) doc.addPage();
    doc.fontSize(14).text('II. TỔNG CHI PHÍ', { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(12).text(`Tổng chi phí: ${fmtVND(data.tongChiPhi)}`);
    doc.moveDown(0.5);

    doc.fontSize(11).text('Danh sách phiếu nhập:');
    doc.moveDown(0.3);

    // Header bảng phiếu nhập
    const pnTop = doc.y;
    doc.fontSize(9)
      .text('Mã phiếu nhập', col1, pnTop, { width: 150 })
      .text('Ngày nhập', col2 + 60, pnTop, { width: 150 })
      .text('Tổng tiền nhập', col4 + 20, pnTop, { width: 120 });
    doc.moveDown(0.3);

    const lineY2 = doc.y;
    doc.moveTo(col1, lineY2).lineTo(col5 + 80, lineY2).stroke();
    doc.moveDown(0.2);

    for (const pn of data.phieuNhap) {
      if (doc.y > 720) doc.addPage();
      const y = doc.y;
      doc.fontSize(8)
        .text(pn.maphieunhap ?? '', col1, y, { width: 150 })
        .text(pn.ngaynhap ? fmtDate(pn.ngaynhap) : '', col2 + 60, y, { width: 150 })
        .text(fmtVND(Number(pn.tongtiennhap ?? 0)), col4 + 20, y, { width: 120 });
      doc.moveDown(0.3);
    }

    if (data.phieuNhap.length === 0) {
      doc.fontSize(9).text('(Không có phiếu nhập nào trong kỳ này)', col1);
    }

    doc.moveDown(1.5);

    // ── PHẦN 3: TỔNG KẾT ──
    if (doc.y > 680) doc.addPage();
    doc.fontSize(14).text('III. TỔNG KẾT', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12)
      .text(`Tổng doanh thu:    ${fmtVND(data.tongDoanhThu)}`)
      .text(`Tổng chi phí:      ${fmtVND(data.tongChiPhi)}`)
      .text(`Lợi nhuận:         ${fmtVND(data.loiNhuan)}`);

    doc.end();
  });
}

/* ── lập báo cáo (tạo PDF + upload + insert DB) ───────────── */

export async function lapBaoCao(
  macs: string,
  thang: number,
  nam: number,
  matk: string,
) {
  // Kiểm tra trùng
  const { data: existing } = await supabase
    .from('baocaodoanhthu')
    .select('mabaocao')
    .eq('macs', macs)
    .eq('thang', thang)
    .eq('nam', nam)
    .maybeSingle();

  if (existing) {
    return { data: null, error: new Error(`Báo cáo tháng ${thang}/${nam} của cơ sở này đã tồn tại (${existing.mabaocao}).`) };
  }

  // Lấy dữ liệu tổng quan
  const { data: previewData, error: previewErr } = await preview(macs, thang, nam);
  if (previewErr || !previewData) return { data: null, error: previewErr ?? new Error('Không lấy được dữ liệu.') };

  // Tạo PDF
  const pdfBuffer = await generatePdfBuffer(macs, thang, nam);

  // Lấy tên cơ sở để đặt tên file
  const { data: coso } = await supabase
    .from('coso')
    .select('tencs')
    .eq('macs', macs)
    .maybeSingle();
  const tencsSlug = (coso?.tencs ?? macs).replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  const fileName = `baocao_${tencsSlug}_T${pad2(thang)}_${nam}.pdf`;
  const storagePath = `${macs}/${fileName}`;

  // Upload lên Supabase Storage bucket "baocaopdf"
  const { error: uploadErr } = await supabase.storage
    .from('baocaopdf')
    .upload(storagePath, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true,
    });
  if (uploadErr) return { data: null, error: uploadErr };

  // Lấy public URL
  const { data: urlData } = supabase.storage
    .from('baocaopdf')
    .getPublicUrl(storagePath);
  const linkbaocao = urlData?.publicUrl ?? '';

  // Sinh mã báo cáo
  const { data: allBC } = await supabase.from('baocaodoanhthu').select('mabaocao');
  const mabaocao = nextCode(allBC, 'mabaocao', 'BC', 4);

  // Insert vào DB
  const { data: inserted, error: insertErr } = await supabase
    .from('baocaodoanhthu')
    .insert({
      mabaocao,
      macs,
      thang,
      nam,
      tong_doanh_thu: previewData.tongDoanhThu,
      tong_chi_phi: previewData.tongChiPhi,
      ngaylap: new Date().toISOString(),
      matk,
      linkbaocao,
    })
    .select()
    .single();

  if (insertErr) return { data: null, error: insertErr };

  return { data: { ...inserted, linkbaocao }, error: null };
}

/* ── xóa báo cáo ────────────────────────────────────────── */

export async function xoaBaoCao(mabaocao: string) {
  // Lấy thông tin để xóa file trên storage
  const { data: bc } = await supabase
    .from('baocaodoanhthu')
    .select('macs, thang, nam, linkbaocao')
    .eq('mabaocao', mabaocao)
    .maybeSingle();

  if (!bc) return { error: new Error('Không tìm thấy báo cáo.') };

  // Xóa file trên storage (best effort)
  if (bc.linkbaocao) {
    const urlParts = bc.linkbaocao.split('/baocaopdf/');
    if (urlParts[1]) {
      await supabase.storage.from('baocaopdf').remove([urlParts[1]]);
    }
  }

  const { error } = await supabase
    .from('baocaodoanhthu')
    .delete()
    .eq('mabaocao', mabaocao);

  return { error };
}
