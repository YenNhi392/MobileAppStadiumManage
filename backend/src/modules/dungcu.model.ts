import supabase from "../config/supabase.config";

export type DungCuFilters = {
  search?: string;
  status?: string;
  trangthai?: string;
  macs?: string;
  maloaidc?: string;
  maloaitt?: string;
  loaithethao?: string;
};

export type CreateEquipmentInput = {
  macs?: string;
  MaCS?: string;
  madc?: string;
  MaDC?: string;
  maloaidc?: string;
  MaLoaiDC?: string;
  tenloaidc?: string;
  TenLoaiDC?: string;
  maloaitt?: string;
  MaLoaiTT?: string;
  loaithethao?: string;
  tenloaitt?: string;
  TenLoaiTT?: string;
  tendc?: string;
  TenDC?: string;
  tendungcu?: string;
  TenDungCu?: string;
  hang?: string;
  Hang?: string;
  mota?: string;
  MoTa?: string;
  hinhanh?: string;
  HinhAnh?: string;
  trangthai?: string;
  TrangThai?: string;
  soluong?: number | string;
  SoLuong?: number | string;
  soluonghienco?: number | string;
  SoLuongHienCo?: number | string;
  dongianhap?: number | string;
  DonGiaKhiNhap?: number | string;
  dongiachothue?: number | string;
  DonGiaChoThue?: number | string;
  sotienthechan?: number | string;
  SoTienTheChan?: number | string;
};

export type UpdateEquipmentInput = Partial<CreateEquipmentInput>;

type AnyRecord = Record<string, unknown>;

type CandidateResult<T> = {
  tableName: string;
  data: T;
};

type ListCandidateResult<T> = {
  tableName: string;
  data: T[];
};

const TABLES = {
  dungcu: ["dungcu", "DUNGCU"],
  loaidungcu: ["loaidungcu", "LOAIDUNGCU"],
  loaithao: ["loaithethao", "LOAITHETHAO", "loaithao"],
  phieuNhap: ["phieunhapdc", "PHIEUNHAPDC", "phieunhapdungcu", "PHIEUNHAPDUNGCU"],
  chiTietNhap: [
    "ct_phieunhapdc",
    "CT_PHIEUNHAPDC",
    "chitietnhap",
    "CHITIETNHAP",
  ],
};

const DUNG_CU_COLUMNS = {
  id: ["madc", "MaDC"],
  typeId: ["maloaidc", "MaLoaiDC"],
  facilityId: ["macs", "MaCS"],
  name: ["tendc", "TenDC", "tendungcu", "TenDungCu"],
  brand: ["hang", "Hang", "thuonghieu", "ThuongHieu"],
  description: ["mota", "MoTa"],
  image: ["hinhanh", "HinhAnh", "image_url", "ImageUrl"],
  status: ["trangthai", "TrangThai"],
  quantity: ["soluong", "SoLuong"],
  currentQuantity: ["soluonghienco", "SoLuongHienCo"],
  importPrice: ["dongianhap", "DonGiaKhiNhap"],
  rentPrice: ["dongiachothue", "DonGiaChoThue"],
  deposit: ["sotienthechan", "SoTienTheChan"],
};

const LOAI_DUNG_CU_COLUMNS = {
  id: ["maloaidc", "MaLoaiDC"],
  name: ["tenloaidc", "TenLoaiDC"],
  sportId: ["maloaitt", "MaLoaiTT"],
};

const LOAI_THE_THAO_COLUMNS = {
  id: ["maloaitt", "MaLoaiTT"],
  name: ["tenloaitt", "TenLoaiTT"],
};

function getValue(row: AnyRecord, keys: string[]) {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(row, key)) {
      return row[key];
    }
  }

  return undefined;
}

function getString(row: AnyRecord, keys: string[]) {
  const value = getValue(row, keys);
  return value === null || typeof value === "undefined" ? "" : String(value).trim();
}

function getNumber(row: AnyRecord, keys: string[]) {
  const value = getValue(row, keys);
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function getInputString(input: CreateEquipmentInput, keys: string[]) {
  return getString(input as AnyRecord, keys);
}

function getInputNumber(input: CreateEquipmentInput, keys: string[]) {
  const value = getValue(input as AnyRecord, keys);
  if (value === null || typeof value === "undefined" || value === "") {
    return undefined;
  }

  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : undefined;
}

function normalizeText(value?: string | null) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-_]/g, " ")
    .trim()
    .toLowerCase();
}

function isMissingTableError(error: unknown) {
  const item = error as { code?: string; message?: string };
  const message = String(item?.message ?? "").toLowerCase();
  return (
    item?.code === "42P01" ||
    message.includes("could not find the table") ||
    message.includes("relation") && message.includes("does not exist")
  );
}

async function selectFromCandidates<T extends AnyRecord>(
  tableNames: string[],
  selectQuery?: string,
): Promise<ListCandidateResult<T>> {
  let lastError: unknown = null;

  for (const tableName of tableNames) {
    const { data, error } = await supabase
      .from(tableName)
      .select(selectQuery ?? "*");

    if (!error) {
      return { tableName, data: (data ?? []) as unknown as T[] };
    }

    lastError = error;
  }

  throw lastError ?? new Error("Khong tim thay bang phu hop");
}

async function executeSingleFromCandidates<T extends AnyRecord>(
  tableNames: string[],
  queryFactory: (tableName: string) => PromiseLike<{ data: T | null; error: unknown }>,
): Promise<CandidateResult<T | null>> {
  let lastError: unknown = null;

  for (const tableName of tableNames) {
    const { data, error } = await queryFactory(tableName);
    if (!error) {
      return { tableName, data };
    }

    lastError = error;
  }

  throw lastError ?? new Error("Khong tim thay bang phu hop");
}

function keysOf(rows: AnyRecord[], tableName: string) {
  if (rows.length > 0) {
    return new Set(Object.keys(rows[0]));
  }

  return new Set(tableName === tableName.toUpperCase() ? [] : []);
}

function pickColumn(
  availableKeys: Set<string>,
  candidates: string[],
  fallbackLower: string,
  fallbackUpper: string,
  tableName: string,
) {
  for (const key of candidates) {
    if (availableKeys.has(key)) {
      return key;
    }
  }

  return tableName === tableName.toUpperCase() ? fallbackUpper : fallbackLower;
}

function addOptionalColumn(
  target: AnyRecord,
  availableKeys: Set<string>,
  candidates: string[],
  value: unknown,
) {
  if (typeof value === "undefined" || value === "") {
    return;
  }

  const columnName = candidates.find((candidate) => availableKeys.has(candidate));
  if (columnName) {
    target[columnName] = value;
  }
}

async function getSchemaInfo(tableNames: string[]) {
  const result = await selectFromCandidates<AnyRecord>(tableNames);
  return {
    tableName: result.tableName,
    keys: keysOf(result.data, result.tableName),
    rows: result.data,
  };
}

async function generateNextCode(
  tableNames: string[],
  codeColumns: string[],
  prefix: string,
  padLength: number,
) {
  const { data } = await selectFromCandidates<AnyRecord>(tableNames);
  const maxNumber = data.reduce((max, item) => {
    const code = getString(item, codeColumns);
    const numberPart = Number(code.replace(/\D/g, ""));
    return Number.isFinite(numberPart) ? Math.max(max, numberPart) : max;
  }, 0);

  return `${prefix}${String(maxNumber + 1).padStart(padLength, "0")}`;
}

async function getSportMaps() {
  try {
    const { data } = await selectFromCandidates<AnyRecord>(TABLES.loaithao);
    const byId = new Map<string, string>();
    const byName = new Map<string, string>();

    data.forEach((item) => {
      const id = getString(item, LOAI_THE_THAO_COLUMNS.id);
      const name = getString(item, LOAI_THE_THAO_COLUMNS.name);
      if (id) {
        byId.set(id, name);
      }
      if (name) {
        byName.set(normalizeText(name), id);
      }
    });

    return { byId, byName };
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }

    return { byId: new Map<string, string>(), byName: new Map<string, string>() };
  }
}

async function getLoaiDungCuRows() {
  try {
    const result = await selectFromCandidates<AnyRecord>(TABLES.loaidungcu);
    return result.data;
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }

    return [];
  }
}

async function getLoaiDungCuMap() {
  const [typeRows, sportMaps] = await Promise.all([getLoaiDungCuRows(), getSportMaps()]);
  const byId = new Map<string, {
    id: string;
    name: string;
    sportId: string;
    sportName: string;
  }>();

  typeRows.forEach((item) => {
    const id = getString(item, LOAI_DUNG_CU_COLUMNS.id);
    const name = getString(item, LOAI_DUNG_CU_COLUMNS.name);
    const sportId = getString(item, LOAI_DUNG_CU_COLUMNS.sportId);
    if (!id) {
      return;
    }

    byId.set(id, {
      id,
      name,
      sportId,
      sportName: sportMaps.byId.get(sportId) ?? "",
    });
  });

  return byId;
}

async function createLoaiDungCu(tenLoaiDC: string, maLoaiTT?: string) {
  const schema = await getSchemaInfo(TABLES.loaidungcu);
  const maLoaiDC = await generateNextCode(
    TABLES.loaidungcu,
    LOAI_DUNG_CU_COLUMNS.id,
    "LDC",
    2,
  );

  const idColumn = pickColumn(
    schema.keys,
    LOAI_DUNG_CU_COLUMNS.id,
    "maloaidc",
    "MaLoaiDC",
    schema.tableName,
  );
  const nameColumn = pickColumn(
    schema.keys,
    LOAI_DUNG_CU_COLUMNS.name,
    "tenloaidc",
    "TenLoaiDC",
    schema.tableName,
  );
  const sportColumn = pickColumn(
    schema.keys,
    LOAI_DUNG_CU_COLUMNS.sportId,
    "maloaitt",
    "MaLoaiTT",
    schema.tableName,
  );

  const row: AnyRecord = {
    [idColumn]: maLoaiDC,
    [nameColumn]: tenLoaiDC,
  };

  if (maLoaiTT) {
    row[sportColumn] = maLoaiTT;
  }

  const { data, error } = await supabase
    .from(schema.tableName)
    .insert([row])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return getString((data ?? row) as AnyRecord, LOAI_DUNG_CU_COLUMNS.id) || maLoaiDC;
}

async function resolveLoaiDungCuId(input: CreateEquipmentInput) {
  const inputTypeId = getInputString(input, DUNG_CU_COLUMNS.typeId);
  if (inputTypeId) {
    return inputTypeId;
  }

  const requestedTypeName = getInputString(input, LOAI_DUNG_CU_COLUMNS.name);
  const requestedSportId = getInputString(input, LOAI_DUNG_CU_COLUMNS.sportId);
  const requestedSportName =
    getInputString(input, ["loaithethao"]) ||
    getInputString(input, LOAI_THE_THAO_COLUMNS.name);
  const [typeRows, sportMaps] = await Promise.all([getLoaiDungCuRows(), getSportMaps()]);

  if (requestedTypeName) {
    const foundByName = typeRows.find(
      (item) =>
        normalizeText(getString(item, LOAI_DUNG_CU_COLUMNS.name)) ===
        normalizeText(requestedTypeName),
    );

    if (foundByName) {
      return getString(foundByName, LOAI_DUNG_CU_COLUMNS.id);
    }
  }

  const sportId = requestedSportId || sportMaps.byName.get(normalizeText(requestedSportName));
  if (sportId) {
    const foundBySport = typeRows.find(
      (item) => getString(item, LOAI_DUNG_CU_COLUMNS.sportId) === sportId,
    );

    if (foundBySport) {
      return getString(foundBySport, LOAI_DUNG_CU_COLUMNS.id);
    }
  }

  if (requestedTypeName) {
    return await createLoaiDungCu(requestedTypeName, sportId);
  }

  throw new Error("maloaidc, tenloaidc hoac loaithethao la bat buoc");
}

async function getImportSummaryMap() {
  const summaryByEquipmentId = new Map<string, {
    totalQuantity: number;
    latestImportPrice: number;
  }>();

  try {
    const { data } = await selectFromCandidates<AnyRecord>(TABLES.chiTietNhap);

    data.forEach((item) => {
      const equipmentId = getString(item, DUNG_CU_COLUMNS.id);
      if (!equipmentId) {
        return;
      }

      const current = summaryByEquipmentId.get(equipmentId) ?? {
        totalQuantity: 0,
        latestImportPrice: 0,
      };

      current.totalQuantity += getNumber(item, DUNG_CU_COLUMNS.quantity);
      const importPrice = getNumber(item, DUNG_CU_COLUMNS.importPrice);
      if (importPrice > 0) {
        current.latestImportPrice = importPrice;
      }

      summaryByEquipmentId.set(equipmentId, current);
    });
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }
  }

  return summaryByEquipmentId;
}

function normalizeEquipment(
  item: AnyRecord,
  loaiDungCuById: Map<string, {
    id: string;
    name: string;
    sportId: string;
    sportName: string;
  }>,
  importSummaryByEquipmentId: Map<string, {
    totalQuantity: number;
    latestImportPrice: number;
  }>,
) {
  const id = getString(item, DUNG_CU_COLUMNS.id);
  const typeId = getString(item, DUNG_CU_COLUMNS.typeId);
  const typeInfo = loaiDungCuById.get(typeId);
  const importSummary = importSummaryByEquipmentId.get(id);
  const savedQuantity =
    getNumber(item, DUNG_CU_COLUMNS.currentQuantity) ||
    getNumber(item, DUNG_CU_COLUMNS.quantity);
  const quantity = savedQuantity || importSummary?.totalQuantity || 0;
  const status = getString(item, DUNG_CU_COLUMNS.status) || (quantity > 0 ? "Có sẵn" : "Hết hàng");
  const importPrice =
    getNumber(item, DUNG_CU_COLUMNS.importPrice) || importSummary?.latestImportPrice || 0;

  return {
    madc: id,
    id,
    macs: getString(item, DUNG_CU_COLUMNS.facilityId),
    maloaidc: typeId,
    tenloaidc: typeInfo?.name ?? "",
    maloaitt: typeInfo?.sportId ?? "",
    tenloaitt: typeInfo?.sportName ?? "",
    tendc: getString(item, DUNG_CU_COLUMNS.name),
    tendungcu: getString(item, DUNG_CU_COLUMNS.name),
    hang: getString(item, DUNG_CU_COLUMNS.brand),
    mota: getString(item, DUNG_CU_COLUMNS.description),
    hinhanh: getString(item, DUNG_CU_COLUMNS.image),
    trangthai: status,
    soluong: quantity,
    soluonghienco: quantity,
    dongianhap: importPrice,
    dongiachothue: getNumber(item, DUNG_CU_COLUMNS.rentPrice),
    sotienthechan: getNumber(item, DUNG_CU_COLUMNS.deposit),
  };
}

function matchesFilters(
  item: ReturnType<typeof normalizeEquipment>,
  filters: DungCuFilters,
) {
  const search = normalizeText(filters.search);
  if (search) {
    const searchable = normalizeText(
      [
        item.madc,
        item.tendc,
        item.hang,
        item.tenloaidc,
        item.tenloaitt,
      ].join(" "),
    );
    if (!searchable.includes(search)) {
      return false;
    }
  }

  const status = normalizeText(filters.trangthai || filters.status);
  if (status && !normalizeText(item.trangthai).includes(status)) {
    return false;
  }

  if (filters.macs && item.macs !== filters.macs) {
    return false;
  }

  if (filters.maloaidc && item.maloaidc !== filters.maloaidc) {
    return false;
  }

  const sportFilter = normalizeText(filters.maloaitt || filters.loaithethao);
  if (
    sportFilter &&
    normalizeText(`${item.maloaitt} ${item.tenloaitt}`).includes(sportFilter) === false
  ) {
    return false;
  }

  return true;
}

export const listEquipment = async (filters: DungCuFilters = {}) => {
  const [equipmentRows, loaiDungCuById, importSummaryByEquipmentId] = await Promise.all([
    selectFromCandidates<AnyRecord>(TABLES.dungcu),
    getLoaiDungCuMap(),
    getImportSummaryMap(),
  ]);

  return equipmentRows.data
    .map((item) => normalizeEquipment(item, loaiDungCuById, importSummaryByEquipmentId))
    .filter((item) => matchesFilters(item, filters));
};

export const getEquipmentById = async (id: string) => {
  const allItems = await listEquipment();
  return allItems.find((item) => item.madc === id || item.id === id) ?? null;
};

export const getThongKeDungCu = async (macs?: string) => {
  const data = await listEquipment({ macs });

  return {
    tongSo: data.length,
    coSan: data.filter(
      (item) =>
        item.soluonghienco > 0 &&
        !normalizeText(item.trangthai).includes("bao tri"),
    ).length,
    baoTri: data.filter((item) => normalizeText(item.trangthai).includes("bao tri")).length,
    hetHang: data.filter((item) => item.soluonghienco <= 0).length,
  };
};

export const getAllLoaiDungCu = async () => {
  const [typeRows, sportMaps] = await Promise.all([getLoaiDungCuRows(), getSportMaps()]);
  return typeRows.map((item) => {
    const sportId = getString(item, LOAI_DUNG_CU_COLUMNS.sportId);
    return {
      maloaidc: getString(item, LOAI_DUNG_CU_COLUMNS.id),
      tenloaidc: getString(item, LOAI_DUNG_CU_COLUMNS.name),
      maloaitt: sportId,
      tenloaitt: sportMaps.byId.get(sportId) ?? "",
    };
  });
};

function buildDungCuPayload(
  input: CreateEquipmentInput,
  schema: {
    tableName: string;
    keys: Set<string>;
  },
  equipmentId: string,
  typeId: string,
) {
  const payload: AnyRecord = {};
  const idColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.id,
    "madc",
    "MaDC",
    schema.tableName,
  );
  const typeColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.typeId,
    "maloaidc",
    "MaLoaiDC",
    schema.tableName,
  );
  const facilityColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.facilityId,
    "macs",
    "MaCS",
    schema.tableName,
  );
  const nameColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.name,
    "tendungcu",
    "TenDungCu",
    schema.tableName,
  );
  const depositColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.deposit,
    "sotienthechan",
    "SoTienTheChan",
    schema.tableName,
  );

  payload[idColumn] = equipmentId;
  payload[typeColumn] = typeId;
  payload[facilityColumn] = getInputString(input, DUNG_CU_COLUMNS.facilityId);
  payload[nameColumn] = getInputString(input, DUNG_CU_COLUMNS.name);
  payload[depositColumn] = getInputNumber(input, DUNG_CU_COLUMNS.deposit) ?? 0;

  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.brand,
    getInputString(input, DUNG_CU_COLUMNS.brand),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.description,
    getInputString(input, DUNG_CU_COLUMNS.description),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.image,
    getInputString(input, DUNG_CU_COLUMNS.image),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.status,
    getInputString(input, DUNG_CU_COLUMNS.status) || "Có sẵn",
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.quantity,
    getInputNumber(input, DUNG_CU_COLUMNS.quantity),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.currentQuantity,
    getInputNumber(input, DUNG_CU_COLUMNS.currentQuantity) ??
      getInputNumber(input, DUNG_CU_COLUMNS.quantity),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.importPrice,
    getInputNumber(input, DUNG_CU_COLUMNS.importPrice),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.rentPrice,
    getInputNumber(input, DUNG_CU_COLUMNS.rentPrice),
  );

  return payload;
}

async function insertImportReceipt(
  input: CreateEquipmentInput,
  equipmentId: string,
  facilityId: string,
) {
  const quantity =
    getInputNumber(input, DUNG_CU_COLUMNS.currentQuantity) ??
    getInputNumber(input, DUNG_CU_COLUMNS.quantity) ??
    1;
  const importPrice = getInputNumber(input, DUNG_CU_COLUMNS.importPrice) ?? 0;

  if (quantity <= 0 && importPrice <= 0) {
    return null;
  }

  const receiptSchema = await getSchemaInfo(TABLES.phieuNhap);
  const detailSchema = await getSchemaInfo(TABLES.chiTietNhap);
  const receiptId = await generateNextCode(
    TABLES.phieuNhap,
    ["maphieunhap", "MaPhieuNhap"],
    "PNH",
    3,
  );
  const total = quantity * importPrice;

  const receiptIdColumn = pickColumn(
    receiptSchema.keys,
    ["maphieunhap", "MaPhieuNhap"],
    "maphieunhap",
    "MaPhieuNhap",
    receiptSchema.tableName,
  );
  const receiptFacilityColumn = pickColumn(
    receiptSchema.keys,
    DUNG_CU_COLUMNS.facilityId,
    "macs",
    "MaCS",
    receiptSchema.tableName,
  );

  const receiptPayload: AnyRecord = {
    [receiptIdColumn]: receiptId,
    [receiptFacilityColumn]: facilityId,
  };

  addOptionalColumn(receiptPayload, receiptSchema.keys, ["ngaynhap", "NgayNhap"], new Date().toISOString().slice(0, 10));
  addOptionalColumn(receiptPayload, receiptSchema.keys, ["tongsoluong", "TongSoLuong"], quantity);
  addOptionalColumn(receiptPayload, receiptSchema.keys, ["tongtiennhap", "TongTienNhap"], total);

  const { error: receiptError } = await supabase
    .from(receiptSchema.tableName)
    .insert([receiptPayload]);

  if (receiptError) {
    throw receiptError;
  }

  const detailReceiptColumn = pickColumn(
    detailSchema.keys,
    ["maphieunhap", "MaPhieuNhap"],
    "maphieunhap",
    "MaPhieuNhap",
    detailSchema.tableName,
  );
  const detailEquipmentColumn = pickColumn(
    detailSchema.keys,
    DUNG_CU_COLUMNS.id,
    "madc",
    "MaDC",
    detailSchema.tableName,
  );

  const detailPayload: AnyRecord = {
    [detailReceiptColumn]: receiptId,
    [detailEquipmentColumn]: equipmentId,
  };

  addOptionalColumn(detailPayload, detailSchema.keys, DUNG_CU_COLUMNS.quantity, quantity);
  addOptionalColumn(detailPayload, detailSchema.keys, DUNG_CU_COLUMNS.importPrice, importPrice);
  addOptionalColumn(detailPayload, detailSchema.keys, ["tonggianhap", "TongGiaNhap"], total);
  addOptionalColumn(detailPayload, detailSchema.keys, ["sotienthanhtoan", "SoTienThanhToan"], total);
  addOptionalColumn(detailPayload, detailSchema.keys, ["tienhoanlai", "TienHoanLai"], 0);

  const { error: detailError } = await supabase
    .from(detailSchema.tableName)
    .insert([detailPayload]);

  if (detailError) {
    throw detailError;
  }

  return receiptId;
}

export const createEquipment = async (input: CreateEquipmentInput) => {
  const schema = await getSchemaInfo(TABLES.dungcu);
  const equipmentId =
    getInputString(input, DUNG_CU_COLUMNS.id) ||
    (await generateNextCode(TABLES.dungcu, DUNG_CU_COLUMNS.id, "DC", 3));
  const facilityId = getInputString(input, DUNG_CU_COLUMNS.facilityId);
  const typeId = await resolveLoaiDungCuId(input);
  const payload = buildDungCuPayload(input, schema, equipmentId, typeId);

  const { data, error } = await supabase
    .from(schema.tableName)
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw error;
  }

  try {
    await insertImportReceipt(input, equipmentId, facilityId);
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }
  }

  return await getEquipmentById(equipmentId) ?? data;
};

function buildDungCuUpdatePayload(
  input: UpdateEquipmentInput,
  schema: {
    tableName: string;
    keys: Set<string>;
  },
) {
  const payload: AnyRecord = {};

  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.typeId,
    getInputString(input, DUNG_CU_COLUMNS.typeId),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.facilityId,
    getInputString(input, DUNG_CU_COLUMNS.facilityId),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.name,
    getInputString(input, DUNG_CU_COLUMNS.name),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.brand,
    getInputString(input, DUNG_CU_COLUMNS.brand),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.description,
    getInputString(input, DUNG_CU_COLUMNS.description),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.image,
    getInputString(input, DUNG_CU_COLUMNS.image),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.status,
    getInputString(input, DUNG_CU_COLUMNS.status),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.quantity,
    getInputNumber(input, DUNG_CU_COLUMNS.quantity),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.currentQuantity,
    getInputNumber(input, DUNG_CU_COLUMNS.currentQuantity),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.importPrice,
    getInputNumber(input, DUNG_CU_COLUMNS.importPrice),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.rentPrice,
    getInputNumber(input, DUNG_CU_COLUMNS.rentPrice),
  );
  addOptionalColumn(
    payload,
    schema.keys,
    DUNG_CU_COLUMNS.deposit,
    getInputNumber(input, DUNG_CU_COLUMNS.deposit),
  );

  return payload;
}

export const updateEquipment = async (id: string, input: UpdateEquipmentInput) => {
  const schema = await getSchemaInfo(TABLES.dungcu);
  const idColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.id,
    "madc",
    "MaDC",
    schema.tableName,
  );
  const payload = buildDungCuUpdatePayload(input, schema);

  if (Object.keys(payload).length === 0) {
    return await getEquipmentById(id);
  }

  const { error } = await supabase
    .from(schema.tableName)
    .update(payload)
    .eq(idColumn, id);

  if (error) {
    throw error;
  }

  return await getEquipmentById(id);
};

export const deleteEquipment = async (id: string) => {
  const schema = await getSchemaInfo(TABLES.dungcu);
  const idColumn = pickColumn(
    schema.keys,
    DUNG_CU_COLUMNS.id,
    "madc",
    "MaDC",
    schema.tableName,
  );

  const { data, error } = await supabase
    .from(schema.tableName)
    .delete()
    .eq(idColumn, id)
    .select();

  if (error) {
    throw error;
  }

  return data ?? [];
};

// Aliases theo style cua san.model.ts
export const findAll = async (filters: DungCuFilters) => {
  return { data: await listEquipment(filters), error: null };
};

export const findById = async (id: string) => {
  return { data: await getEquipmentById(id), error: null };
};

export const create = async (payload: CreateEquipmentInput) => {
  return { data: await createEquipment(payload), error: null };
};

export const update = async (id: string, payload: UpdateEquipmentInput) => {
  return { data: await updateEquipment(id, payload), error: null };
};

export const Delete = async (id: string) => {
  return { data: await deleteEquipment(id), error: null };
};
