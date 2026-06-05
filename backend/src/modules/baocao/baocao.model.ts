import { supabaseClient as supabase } from '../../config/supabase.js';
import * as doanhthuModel from '../superadmin/doanhthu.model.js';
import PDFDocument from 'pdfkit';
import path from 'path';
// Xóa import.meta vì dự án build CommonJS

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

  if (macs === 'ALL') {
    // Tất cả chi nhánh → chỉ lấy báo cáo tổng hợp (macs IS NULL)
    q = q.is('macs', null);
  } else if (macs) {
    q = q.eq('macs', macs);
  }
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

  // Lấy chi tiết phiếu thuê (để hiện phí thuê sân, phí thuê dụng cụ) - Tối ưu bằng Promise.all để tránh timeout
  const phieuThueDetail = await Promise.all(
    (phieuthue ?? []).slice(0, 200).map(async (pt) => {
      const { data: detail } = await doanhthuModel.getHoaDonDetail(pt.maphieuthue);
      return detail ?? pt;
    })
  );

  // Lấy danh sách phiếu nhập
  const startDate = `${nam}-${pad2(thang)}-01`;
  const endDate = thang === 12 ? `${nam + 1}-01-01` : `${nam}-${pad2(thang + 1)}-01`;

  let qpn = supabase
    .from('phieunhapdc')
    .select('maphieunhap, ngaynhap, tongtiennhap')
    .gte('ngaynhap', startDate)
    .lt('ngaynhap', endDate)
    .order('ngaynhap', { ascending: false });

  if (macs !== 'ALL') {
    qpn = qpn.eq('macs', macs);
  }

  const { data: phieunhap } = await qpn;

  let tencs = macs === 'ALL' ? 'Tất cả chi nhánh' : macs;
  if (macs !== 'ALL') {
    const { data: coso } = await supabase
      .from('coso')
      .select('tencs')
      .eq('macs', macs)
      .maybeSingle();
    if (coso?.tencs) tencs = coso.tencs;
  }

  return {
    data: {
      tenCoSo: tencs,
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

    // Register fonts (trong quá trình chạy dist/, __dirname là backend/dist/modules/baocao nên cần ../../../src)
    const fontRegular = path.join(__dirname, '../../../src/assets/fonts/Lexend-Regular.ttf');
    const fontBold = path.join(__dirname, '../../../src/assets/fonts/Lexend-Bold.ttf');
    doc.registerFont('Lexend', fontRegular);
    doc.registerFont('Lexend-Bold', fontBold);

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── HEADER ──
    doc.font('Lexend-Bold').fontSize(20).fillColor('#005CA9').text('BÁO CÁO DOANH THU VÀ CHI PHÍ', { align: 'center' });
    doc.moveDown(0.5);
    doc.font('Lexend').fontSize(12).fillColor('#414752').text(`Cơ sở: ${data.tenCoSo}`, { align: 'center' });
    doc.text(`Kỳ báo cáo: Tháng ${pad2(data.thang)} / Năm ${data.nam}`, { align: 'center' });
    doc.text(`Ngày xuất báo cáo: ${fmtDate(new Date())}`, { align: 'center' });
    doc.moveDown(1);

    // ── PHẦN 1: TỔNG DOANH THU ──
    doc.font('Lexend-Bold').fontSize(14).fillColor('#1A1C1E').text('I. TỔNG DOANH THU');
    doc.moveDown(0.3);
    doc.font('Lexend').fontSize(12).fillColor('#005CA9').text(`Tổng doanh thu: ${fmtVND(data.tongDoanhThu)}`);
    doc.moveDown(0.5);

    // Bảng phiếu thuê
    doc.font('Lexend-Bold').fontSize(11).fillColor('#1A1C1E').text('Danh sách phiếu thuê:');
    doc.moveDown(0.3);

    // Header bảng
    const tableTop = doc.y;
    const col1 = 40, col2 = 140, col3 = 260, col4 = 340, col5 = 430;
    doc.font('Lexend-Bold').fontSize(9).fillColor('#414752');
    doc.text('Mã phiếu', col1, tableTop, { width: 95 });
    doc.text('Ngày lập', col2, tableTop, { width: 115 });
    doc.text('Thuê sân', col3, tableTop, { width: 75 });
    doc.text('Thuê DC', col4, tableTop, { width: 85 });
    doc.text('Tổng', col5, tableTop, { width: 80, align: 'right' });
    
    // Khôi phục Y và vẽ đường kẻ
    doc.y = tableTop + 15;
    const lineY = doc.y;
    doc.moveTo(col1, lineY).lineTo(col5 + 80, lineY).stroke('#D6E4F5');
    doc.y = lineY + 5;

    for (const pt of data.phieuThue) {
      if (doc.y > 720) {
        doc.addPage();
      }
      const y = doc.y;
      const ngaylap = pt.ngaylap ? fmtDate(pt.ngaylap) : '';
      const thuesan = Number((pt as any).tongtienthuesan ?? 0);
      const thuedc = Number((pt as any).tongtienthuedc ?? 0);
      const tong = Number(pt.tongtienphieuthue ?? 0);

      doc.font('Lexend').fontSize(8).fillColor('#1A1C1E');
      doc.text(pt.maphieuthue ?? '', col1, y, { width: 95 });
      doc.text(ngaylap, col2, y, { width: 115 });
      doc.text(fmtVND(thuesan), col3, y, { width: 75 });
      doc.text(fmtVND(thuedc), col4, y, { width: 85 });
      doc.font('Lexend-Bold').fillColor('#005CA9');
      doc.text(fmtVND(tong), col5, y, { width: 80, align: 'right' });
      
      doc.y = y + 15;
      doc.moveTo(col1, doc.y).lineTo(col5 + 80, doc.y).stroke('#F0F1F1');
      doc.y = doc.y + 5;
    }

    if (data.phieuThue.length === 0) {
      doc.font('Lexend').fontSize(9).fillColor('#717783').text('(Không có phiếu thuê nào trong kỳ này)', col1);
    }

    doc.x = 40; // Reset X về margin trái
    doc.moveDown(1);

    // ── PHẦN 2: TỔNG CHI PHÍ ──
    if (doc.y > 680) doc.addPage();
    doc.x = 40;
    doc.font('Lexend-Bold').fontSize(14).fillColor('#1A1C1E').text('II. TỔNG CHI PHÍ', 40);
    doc.moveDown(0.3);
    doc.font('Lexend').fontSize(12).fillColor('#BA1A1A').text(`Tổng chi phí: ${fmtVND(data.tongChiPhi)}`, 40);
    doc.moveDown(0.5);

    doc.font('Lexend-Bold').fontSize(11).fillColor('#1A1C1E').text('Danh sách phiếu nhập:', 40);
    doc.moveDown(0.3);

    // Header bảng phiếu nhập
    const pnTop = doc.y;
    doc.font('Lexend-Bold').fontSize(9).fillColor('#414752');
    doc.text('Mã phiếu nhập', col1, pnTop, { width: 150 });
    doc.text('Ngày nhập', col2 + 60, pnTop, { width: 150 });
    doc.text('Tổng tiền nhập', col4 + 20, pnTop, { width: 120, align: 'right' });
    
    // Khôi phục Y và kẻ đường
    doc.y = pnTop + 15;
    const lineY2 = doc.y;
    doc.moveTo(col1, lineY2).lineTo(col5 + 80, lineY2).stroke('#D6E4F5');
    doc.y = lineY2 + 5;

    for (const pn of data.phieuNhap) {
      if (doc.y > 720) doc.addPage();
      const y = doc.y;
      doc.font('Lexend').fontSize(8).fillColor('#1A1C1E');
      doc.text(pn.maphieunhap ?? '', col1, y, { width: 150 });
      doc.text(pn.ngaynhap ? fmtDate(pn.ngaynhap) : '', col2 + 60, y, { width: 150 });
      doc.font('Lexend-Bold').fillColor('#BA1A1A');
      doc.text(fmtVND(Number(pn.tongtiennhap ?? 0)), col4 + 20, y, { width: 120, align: 'right' });
      
      doc.y = y + 15;
      doc.moveTo(col1, doc.y).lineTo(col5 + 80, doc.y).stroke('#F0F1F1');
      doc.y = doc.y + 5;
    }

    if (data.phieuNhap.length === 0) {
      doc.x = 40;
      doc.font('Lexend').fontSize(9).fillColor('#717783').text('(Không có phiếu nhập nào trong kỳ này)', col1);
    }

    doc.x = 40; // Reset X về margin trái
    doc.moveDown(1.5);

    // ── PHẦN 3: TỔNG KẾT ──
    if (doc.y > 680) doc.addPage();
    doc.x = 40;
    doc.font('Lexend-Bold').fontSize(14).fillColor('#1A1C1E').text('III. TỔNG KẾT', 40);
    doc.moveDown(0.5);
    doc.font('Lexend-Bold').fontSize(12);
    doc.fillColor('#005CA9').text(`Tổng doanh thu:    ${fmtVND(data.tongDoanhThu)}`, 40);
    doc.moveDown(0.3);
    doc.fillColor('#BA1A1A').text(`Tổng chi phí:         ${fmtVND(data.tongChiPhi)}`, 40);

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
  // Không còn kiểm tra trùng, luôn cho phép tạo mới báo cáo (báo cáo lần 2, lần 3...)

  // Sinh mã báo cáo trước để đưa vào tên file PDF
  const { data: allBC } = await supabase.from('baocaodoanhthu').select('mabaocao');
  const mabaocao = nextCode(allBC, 'mabaocao', 'BC', 4);

  // Lấy dữ liệu tổng quan
  const { data: previewData, error: previewErr } = await preview(macs, thang, nam);
  if (previewErr || !previewData) return { data: null, error: previewErr ?? new Error('Không lấy được dữ liệu.') };

  // Tạo PDF
  const pdfBuffer = await generatePdfBuffer(macs, thang, nam);

  // Sinh tên file duy nhất có chứa mabaocao
  let tencsSlug = (previewData.tenCoSo ?? 'Chung').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  const fileName = `baocao_${tencsSlug}_T${pad2(thang)}_${nam}_${mabaocao}.pdf`;
  const folder = macs === 'ALL' ? 'CHUNG' : macs;
  const storagePath = `${folder}/${fileName}`;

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

  // Insert vào DB
  const { data: inserted, error: insertErr } = await supabase
    .from('baocaodoanhthu')
    .insert({
      mabaocao,
      macs: macs === 'ALL' ? null : macs,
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
