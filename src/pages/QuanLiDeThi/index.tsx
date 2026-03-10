// src/pages/QuanLiDeThi/index.tsx
import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Card,
  Input,
  Button,
  Select,
  Table,
  InputNumber,
  message,
  Modal,
  Divider,
  Tabs,
  Tag,
  Space,
  Typography,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import {
  MonHoc,
  KhoiKienThuc,
  CauHoi,
  DeThi,
  CauTrucDeThi,
  CauTrucRow,
  DoKhoList,
  DoKhoColor,
  DoKhoBorderColor,
  LS_KEYS,
  randomPick,
  demCauTheoDoKho,
} from "@/models/quanlidethi";

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const IndexPage: React.FC = () => {
  // ==================== STATE ====================

  const [monList, setMonList] = useState<MonHoc[]>([]);
  const [khoiList, setKhoiList] = useState<KhoiKienThuc[]>([]);
  const [cauList, setCauList] = useState<CauHoi[]>([]);
  const [deList, setDeList] = useState<DeThi[]>([]);
  const [cauTrucList, setCauTrucList] = useState<CauTrucDeThi[]>([]);

  // form khối
  const [tenKhoi, setTenKhoi] = useState("");

  // form môn
  const [tenMon, setTenMon] = useState("");
  const [soTinChi, setSoTinChi] = useState<number | undefined>(undefined);

  // form câu hỏi
  const [chonMonCau, setChonMonCau] = useState<number | undefined>(undefined);
  const [chonKhoiCau, setChonKhoiCau] = useState<number | undefined>(undefined);
  const [chonDoKhoCau, setChonDoKhoCau] = useState<string | undefined>(undefined);
  const [noiDungCau, setNoiDungCau] = useState("");

  // bộ lọc tìm kiếm câu hỏi
  const [filterMon, setFilterMon] = useState<number | undefined>(undefined);
  const [filterDoKho, setFilterDoKho] = useState<string | undefined>(undefined);
  const [filterKhoi, setFilterKhoi] = useState<number | undefined>(undefined);
  const [filterText, setFilterText] = useState("");

  // tạo đề nhanh
  const [monTaoDe, setMonTaoDe] = useState<number | undefined>(undefined);
  const [soDe, setSoDe] = useState<number>(0);
  const [soTB, setSoTB] = useState<number>(0);
  const [soKho, setSoKho] = useState<number>(0);
  const [soRatKho, setSoRatKho] = useState<number>(0);

  // form cấu trúc đề
  const [tenCauTruc, setTenCauTruc] = useState("");
  const [monCauTruc, setMonCauTruc] = useState<number | undefined>(undefined);
  const [cauTrucRows, setCauTrucRows] = useState<CauTrucRow[]>([
    { khoiId: undefined, soDeRow: 0, soTBRow: 0, soKhoRow: 0, soRatKhoRow: 0 },
  ]);

  // tạo đề từ cấu trúc
  const [cauTrucChon, setCauTrucChon] = useState<number | undefined>(undefined);

  // modal sửa đề
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingDe, setEditingDe] = useState<DeThi | null>(null);
  const [editSoDe, setEditSoDe] = useState<number>(0);
  const [editSoTB, setEditSoTB] = useState<number>(0);
  const [editSoKho, setEditSoKho] = useState<number>(0);
  const [editSoRatKho, setEditSoRatKho] = useState<number>(0);

  // modal xem đề
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingDe, setViewingDe] = useState<DeThi | null>(null);

  // ==================== LOAD & PERSIST ====================

  useEffect(() => {
    const m = localStorage.getItem(LS_KEYS.MON);
    const k = localStorage.getItem(LS_KEYS.KHOI);
    const c = localStorage.getItem(LS_KEYS.CAUHOI);
    const d = localStorage.getItem(LS_KEYS.DETHI);
    const ct = localStorage.getItem(LS_KEYS.CAUTRUC);
    if (m) setMonList(JSON.parse(m));
    if (k) setKhoiList(JSON.parse(k));
    if (c) setCauList(JSON.parse(c));
    if (d) setDeList(JSON.parse(d));
    if (ct) setCauTrucList(JSON.parse(ct));
  }, []);

  useEffect(() => { localStorage.setItem(LS_KEYS.MON, JSON.stringify(monList)); }, [monList]);
  useEffect(() => { localStorage.setItem(LS_KEYS.KHOI, JSON.stringify(khoiList)); }, [khoiList]);
  useEffect(() => { localStorage.setItem(LS_KEYS.CAUHOI, JSON.stringify(cauList)); }, [cauList]);
  useEffect(() => { localStorage.setItem(LS_KEYS.DETHI, JSON.stringify(deList)); }, [deList]);
  useEffect(() => { localStorage.setItem(LS_KEYS.CAUTRUC, JSON.stringify(cauTrucList)); }, [cauTrucList]);

  // ==================== CRUD KHỐI KIẾN THỨC ====================

  const themKhoi = () => {
    if (!tenKhoi.trim()) { message.warning("Nhập tên khối kiến thức"); return; }
    setKhoiList(s => [...s, { Id: Date.now(), TenKhoi: tenKhoi.trim() }]);
    setTenKhoi("");
    message.success("Đã thêm khối kiến thức");
  };

  const xoaKhoi = (id: number) => {
    Modal.confirm({
      title: "Xóa khối kiến thức này?",
      okText: "Xóa", okType: "danger", cancelText: "Hủy",
      onOk: () => { setKhoiList(s => s.filter(k => k.Id !== id)); message.success("Đã xóa"); },
    });
  };

  // ==================== CRUD MÔN HỌC ====================

  const themMon = () => {
    if (!tenMon.trim() || !soTinChi) { message.warning("Nhập tên môn và số tín chỉ"); return; }
    const m: MonHoc = { Id: Date.now(), MaMon: "MH" + Date.now(), TenMon: tenMon.trim(), SoTinChi: soTinChi };
    setMonList(s => [...s, m]);
    setTenMon(""); setSoTinChi(undefined);
    message.success("Đã thêm môn học");
  };

  const xoaMon = (id: number) => {
    Modal.confirm({
      title: "Xóa môn học này?",
      okText: "Xóa", okType: "danger", cancelText: "Hủy",
      onOk: () => { setMonList(s => s.filter(m => m.Id !== id)); message.success("Đã xóa"); },
    });
  };

  // ==================== CRUD CÂU HỎI ====================

  const themCau = () => {
    if (!chonMonCau || !chonKhoiCau || !chonDoKhoCau || !noiDungCau.trim()) {
      message.warning("Vui lòng chọn môn, khối kiến thức, độ khó và nhập nội dung câu hỏi");
      return;
    }
    const c: CauHoi = {
      Id: Date.now(),
      MonId: chonMonCau,
      KhoiId: chonKhoiCau,
      NoiDung: noiDungCau.trim(),
      DoKho: chonDoKhoCau,
    };
    setCauList(s => [...s, c]);
    setNoiDungCau("");
    message.success("Đã thêm câu hỏi vào ngân hàng");
  };

  const xoaCau = (id: number) => {
    Modal.confirm({
      title: "Xóa câu hỏi này?",
      okText: "Xóa", okType: "danger", cancelText: "Hủy",
      onOk: () => { setCauList(s => s.filter(c => c.Id !== id)); message.success("Đã xóa câu hỏi"); },
    });
  };

  const filteredCauList = cauList.filter(c => {
    if (filterMon && c.MonId !== filterMon) return false;
    if (filterDoKho && c.DoKho !== filterDoKho) return false;
    if (filterKhoi && c.KhoiId !== filterKhoi) return false;
    if (filterText && !c.NoiDung.toLowerCase().includes(filterText.toLowerCase())) return false;
    return true;
  });

  // ==================== TẠO ĐỀ NHANH ====================

  const taoDeTrucTiep = () => {
    if (!monTaoDe) { message.error("Chọn môn để tạo đề"); return; }
    const need = [
      { doKho: "Dễ", n: soDe },
      { doKho: "Trung bình", n: soTB },
      { doKho: "Khó", n: soKho },
      { doKho: "Rất khó", n: soRatKho },
    ];
    const source = cauList.filter(c => c.MonId === monTaoDe);
    const shortage: string[] = [];
    const pickList: CauHoi[] = [];
    for (const item of need) {
      if (item.n <= 0) continue;
      const pool = source.filter(q => q.DoKho === item.doKho);
      if (pool.length < item.n) {
        shortage.push(`${item.doKho}: cần ${item.n}, có ${pool.length}`);
      } else {
        pickList.push(...randomPick(pool, item.n));
      }
    }
    if (shortage.length) { message.error("Không đủ câu: " + shortage.join("; ")); return; }
    if (pickList.length === 0) { message.warning("Vui lòng nhập số câu cần tạo"); return; }
    setDeList(s => [{ Id: Date.now(), MonId: monTaoDe, CauHoi: pickList, CreatedAt: Date.now() }, ...s]);
    message.success(`Tạo đề thành công (${pickList.length} câu)`);
    setSoDe(0); setSoTB(0); setSoKho(0); setSoRatKho(0);
  };

  // ==================== CẤU TRÚC ĐỀ THI ====================

  const themRowCauTruc = () => {
    setCauTrucRows(s => [...s, { khoiId: undefined, soDeRow: 0, soTBRow: 0, soKhoRow: 0, soRatKhoRow: 0 }]);
  };

  const updateRow = (idx: number, field: keyof CauTrucRow, val: any) => {
    setCauTrucRows(s => s.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  const xoaRow = (idx: number) => {
    setCauTrucRows(s => s.filter((_, i) => i !== idx));
  };

  const luuCauTruc = () => {
    if (!tenCauTruc.trim()) { message.warning("Nhập tên cấu trúc đề"); return; }
    if (!monCauTruc) { message.warning("Chọn môn học cho cấu trúc"); return; }
    if (cauTrucRows.some(r => !r.khoiId)) { message.warning("Chọn khối kiến thức cho tất cả các hàng"); return; }
    const ct: CauTrucDeThi = {
      Id: Date.now(),
      TenCauTruc: tenCauTruc.trim(),
      MonId: monCauTruc,
      CauTrucKhoiList: cauTrucRows.map(r => ({
        khoiId: r.khoiId!,
        doKhoList: [
          { doKho: "Dễ", soCau: r.soDeRow },
          { doKho: "Trung bình", soCau: r.soTBRow },
          { doKho: "Khó", soCau: r.soKhoRow },
          { doKho: "Rất khó", soCau: r.soRatKhoRow },
        ].filter(x => x.soCau > 0),
      })),
      CreatedAt: Date.now(),
    };
    setCauTrucList(s => [ct, ...s]);
    message.success("Đã lưu cấu trúc đề thi");
    setTenCauTruc(""); setMonCauTruc(undefined);
    setCauTrucRows([{ khoiId: undefined, soDeRow: 0, soTBRow: 0, soKhoRow: 0, soRatKhoRow: 0 }]);
  };

  const xoaCauTruc = (id: number) => {
    Modal.confirm({
      title: "Xóa cấu trúc đề thi này?",
      okText: "Xóa", okType: "danger", cancelText: "Hủy",
      onOk: () => { setCauTrucList(s => s.filter(c => c.Id !== id)); message.success("Đã xóa cấu trúc"); },
    });
  };

  // ==================== TẠO ĐỀ TỪ CẤU TRÚC ====================

  const taoDetuCauTruc = () => {
    if (!cauTrucChon) { message.error("Chọn cấu trúc đề để tạo"); return; }
    const ct = cauTrucList.find(c => c.Id === cauTrucChon);
    if (!ct) { message.error("Không tìm thấy cấu trúc"); return; }
    const shortage: string[] = [];
    const pickList: CauHoi[] = [];
    for (const khoiRow of ct.CauTrucKhoiList) {
      for (const doKhoRow of khoiRow.doKhoList) {
        if (doKhoRow.soCau <= 0) continue;
        const pool = cauList.filter(
          c => c.MonId === ct.MonId && c.KhoiId === khoiRow.khoiId && c.DoKho === doKhoRow.doKho
        );
        if (pool.length < doKhoRow.soCau) {
          const tenKhoiName = khoiList.find(k => k.Id === khoiRow.khoiId)?.TenKhoi || String(khoiRow.khoiId);
          shortage.push(`[${tenKhoiName}] ${doKhoRow.doKho}: cần ${doKhoRow.soCau}, có ${pool.length}`);
        } else {
          pickList.push(...randomPick(pool, doKhoRow.soCau));
        }
      }
    }
    if (shortage.length) { message.error("Không đủ câu hỏi: " + shortage.join("; ")); return; }
    if (pickList.length === 0) { message.warning("Cấu trúc không có câu nào được yêu cầu"); return; }
    setDeList(s => [{ Id: Date.now(), MonId: ct.MonId, CauTrucId: ct.Id, CauHoi: pickList, CreatedAt: Date.now() }, ...s]);
    message.success(`Tạo đề thành công từ cấu trúc "${ct.TenCauTruc}" (${pickList.length} câu)`);
  };

  // ==================== SỬA ĐỀ ====================

  const moSuaDe = (d: DeThi) => {
    setEditingDe(d);
    const counts = demCauTheoDoKho(d.CauHoi);
    setEditSoDe(counts["Dễ"] || 0);
    setEditSoTB(counts["Trung bình"] || 0);
    setEditSoKho(counts["Khó"] || 0);
    setEditSoRatKho(counts["Rất khó"] || 0);
    setEditModalVisible(true);
  };

  const luuSuaDe = () => {
    if (!editingDe) return;
    const need = [
      { doKho: "Dễ", n: editSoDe },
      { doKho: "Trung bình", n: editSoTB },
      { doKho: "Khó", n: editSoKho },
      { doKho: "Rất khó", n: editSoRatKho },
    ];
    const source = cauList.filter(c => c.MonId === editingDe.MonId);
    const shortage: string[] = [];
    const newPick: CauHoi[] = [];
    for (const item of need) {
      if (item.n <= 0) continue;
      const pool = source.filter(q => q.DoKho === item.doKho);
      if (pool.length < item.n) {
        shortage.push(`${item.doKho}: cần ${item.n}, có ${pool.length}`);
      } else {
        newPick.push(...randomPick(pool, item.n));
      }
    }
    if (shortage.length) { message.error("Không đủ câu: " + shortage.join("; ")); return; }
    if (newPick.length === 0) { message.warning("Vui lòng nhập số câu cần lấy"); return; }
    setDeList(s => s.map(x => x.Id === editingDe.Id ? { ...editingDe, CauHoi: newPick, CreatedAt: Date.now() } : x));
    setEditModalVisible(false);
    setEditingDe(null);
    message.success("Lưu đề thành công");
  };

  const xoaDe = (id: number) => {
    Modal.confirm({
      title: "Bạn có chắc muốn xóa đề này?",
      okText: "Xóa", okType: "danger", cancelText: "Hủy",
      onOk: () => { setDeList(s => s.filter(d => d.Id !== id)); message.success("Đã xóa đề"); },
    });
  };

  // ==================== TABLE COLUMNS ====================

  const cauColumns = [
    {
      title: "Môn", width: 130,
      render: (r: CauHoi) => monList.find(m => m.Id === r.MonId)?.TenMon || "",
    },
    {
      title: "Khối kiến thức", width: 130,
      render: (r: CauHoi) => khoiList.find(k => k.Id === r.KhoiId)?.TenKhoi || "",
    },
    { title: "Nội dung câu hỏi", dataIndex: "NoiDung", ellipsis: true },
    {
      title: "Độ khó", dataIndex: "DoKho", width: 110,
      render: (v: string) => <Tag color={DoKhoColor[v]}>{v}</Tag>,
    },
    {
      title: "", width: 60,
      render: (_: any, r: CauHoi) => (
        <Button size="small" danger icon={<DeleteOutlined />} onClick={() => xoaCau(r.Id)} />
      ),
    },
  ];

  const deColumns = [
    {
      title: "Môn học", width: 140,
      render: (r: DeThi) => monList.find(m => m.Id === r.MonId)?.TenMon || "",
    },
    {
      title: "Số câu", width: 70,
      render: (r: DeThi) => r.CauHoi.length,
    },
    {
      title: "Cấu trúc", width: 160,
      render: (r: DeThi) => r.CauTrucId
        ? <Tag color="purple">{cauTrucList.find(c => c.Id === r.CauTrucId)?.TenCauTruc || "—"}</Tag>
        : <Tag>Tạo thủ công</Tag>,
    },
    {
      title: "Phân bố độ khó",
      render: (r: DeThi) => {
        const counts = demCauTheoDoKho(r.CauHoi);
        return (
          <Space size={4}>
            {DoKhoList.filter(d => counts[d] > 0).map(d => (
              <Tag key={d} color={DoKhoColor[d]}>{d}: {counts[d]}</Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: "Ngày tạo", width: 110,
      render: (r: DeThi) => new Date(r.CreatedAt).toLocaleDateString("vi-VN"),
    },
    {
      title: "Hành động", width: 130,
      render: (_: any, r: DeThi) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => { setViewingDe(r); setViewModalVisible(true); }}
          />
          <Button size="small" icon={<EditOutlined />} onClick={() => moSuaDe(r)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => xoaDe(r.Id)} />
        </Space>
      ),
    },
  ];

  const cauTrucColumns = [
    { title: "Tên cấu trúc", dataIndex: "TenCauTruc" },
    {
      title: "Môn học", width: 140,
      render: (r: CauTrucDeThi) => monList.find(m => m.Id === r.MonId)?.TenMon || "",
    },
    {
      title: "Tổng câu", width: 80,
      render: (r: CauTrucDeThi) =>
        r.CauTrucKhoiList.reduce((sum, k) => sum + k.doKhoList.reduce((s2, d) => s2 + d.soCau, 0), 0),
    },
    {
      title: "Chi tiết phân bố",
      render: (r: CauTrucDeThi) => (
        <Space size={[4, 4]} wrap>
          {r.CauTrucKhoiList.map(k => {
            const tenKhoiName = khoiList.find(kb => kb.Id === k.khoiId)?.TenKhoi || String(k.khoiId);
            return k.doKhoList.map(d => (
              <Tag key={`${k.khoiId}-${d.doKho}`} color={DoKhoColor[d.doKho]}>
                {tenKhoiName} / {d.doKho}: {d.soCau}
              </Tag>
            ));
          })}
        </Space>
      ),
    },
    {
      title: "", width: 60,
      render: (_: any, r: CauTrucDeThi) => (
        <Button size="small" danger icon={<DeleteOutlined />} onClick={() => xoaCauTruc(r.Id)} />
      ),
    },
  ];

  // ==================== RENDER ====================

  return (
    <>
      <Title level={3} style={{ marginBottom: 16 }}>
        Quản lý ngân hàng câu hỏi &amp; đề thi
      </Title>

      <Tabs defaultActiveKey="1" type="card">

        {/* ===== TAB 1: DANH MỤC ===== */}
        <TabPane tab="Danh mục" key="1">
          <Row gutter={16}>
            <Col span={12}>
              <Card title="Khối kiến thức" size="small">
                <Row gutter={8}>
                  <Col flex="auto">
                    <Input
                      placeholder="Tên khối (VD: Tổng quan, Chuyên sâu...)"
                      value={tenKhoi}
                      onChange={e => setTenKhoi(e.target.value)}
                      onPressEnter={themKhoi}
                    />
                  </Col>
                  <Col>
                    <Button type="primary" icon={<PlusOutlined />} onClick={themKhoi}>Thêm</Button>
                  </Col>
                </Row>
                <Divider style={{ margin: "12px 0" }} />
                <Table
                  size="small"
                  dataSource={khoiList}
                  rowKey="Id"
                  pagination={false}
                  columns={[
                    { title: "Tên khối kiến thức", dataIndex: "TenKhoi" },
                    {
                      title: "", width: 50,
                      render: (_: any, r: KhoiKienThuc) => (
                        <Button size="small" danger icon={<DeleteOutlined />} onClick={() => xoaKhoi(r.Id)} />
                      ),
                    },
                  ]}
                />
              </Card>
            </Col>

            <Col span={12}>
              <Card title="Môn học (Học phần)" size="small">
                <Row gutter={8}>
                  <Col span={13}>
                    <Input
                      placeholder="Tên môn học"
                      value={tenMon}
                      onChange={e => setTenMon(e.target.value)}
                    />
                  </Col>
                  <Col span={6}>
                    <InputNumber
                      placeholder="Tín chỉ"
                      style={{ width: "100%" }}
                      min={1}
                      value={soTinChi}
                      onChange={v => setSoTinChi(v || undefined)}
                    />
                  </Col>
                  <Col span={5}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={themMon} style={{ width: "100%" }}>
                      Thêm
                    </Button>
                  </Col>
                </Row>
                <Divider style={{ margin: "12px 0" }} />
                <Table
                  size="small"
                  dataSource={monList}
                  rowKey="Id"
                  pagination={false}
                  columns={[
                    { title: "Mã môn", dataIndex: "MaMon", width: 110 },
                    { title: "Tên môn", dataIndex: "TenMon" },
                    { title: "TC", dataIndex: "SoTinChi", width: 50 },
                    {
                      title: "", width: 50,
                      render: (_: any, r: MonHoc) => (
                        <Button size="small" danger icon={<DeleteOutlined />} onClick={() => xoaMon(r.Id)} />
                      ),
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* ===== TAB 2: NGÂN HÀNG CÂU HỎI ===== */}
        <TabPane tab="Ngân hàng câu hỏi" key="2">
          <Card title="Thêm câu hỏi mới" size="small" style={{ marginBottom: 16 }}>
            <Row gutter={8} align="bottom">
              <Col span={5}>
                <div style={{ marginBottom: 4 }}><Text type="secondary">Môn học</Text></div>
                <Select
                  placeholder="Chọn môn"
                  style={{ width: "100%" }}
                  value={chonMonCau}
                  onChange={v => setChonMonCau(v)}
                >
                  {monList.map(m => <Option key={m.Id} value={m.Id}>{m.TenMon}</Option>)}
                </Select>
              </Col>
              <Col span={5}>
                <div style={{ marginBottom: 4 }}><Text type="secondary">Khối kiến thức</Text></div>
                <Select
                  placeholder="Chọn khối"
                  style={{ width: "100%" }}
                  value={chonKhoiCau}
                  onChange={v => setChonKhoiCau(v)}
                >
                  {khoiList.map(k => <Option key={k.Id} value={k.Id}>{k.TenKhoi}</Option>)}
                </Select>
              </Col>
              <Col span={4}>
                <div style={{ marginBottom: 4 }}><Text type="secondary">Độ khó</Text></div>
                <Select
                  placeholder="Độ khó"
                  style={{ width: "100%" }}
                  value={chonDoKhoCau}
                  onChange={v => setChonDoKhoCau(v)}
                >
                  {DoKhoList.map(d => (
                    <Option key={d} value={d}><Tag color={DoKhoColor[d]}>{d}</Tag></Option>
                  ))}
                </Select>
              </Col>
              <Col span={8}>
                <div style={{ marginBottom: 4 }}><Text type="secondary">Nội dung câu hỏi</Text></div>
                <Input.TextArea
                  placeholder="Nhập nội dung câu hỏi tự luận..."
                  value={noiDungCau}
                  onChange={e => setNoiDungCau(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 3 }}
                />
              </Col>
              <Col span={2}>
                <Button type="primary" icon={<PlusOutlined />} onClick={themCau} style={{ width: "100%" }}>
                  Thêm
                </Button>
              </Col>
            </Row>
          </Card>

          <Card
            title="Danh sách câu hỏi"
            size="small"
            extra={<Text type="secondary">Tổng: {cauList.length} | Hiển thị: {filteredCauList.length}</Text>}
          >
            <Row gutter={8} style={{ marginBottom: 12 }}>
              <Col span={5}>
                <Select allowClear placeholder="Lọc theo môn" style={{ width: "100%" }} value={filterMon} onChange={v => setFilterMon(v)}>
                  {monList.map(m => <Option key={m.Id} value={m.Id}>{m.TenMon}</Option>)}
                </Select>
              </Col>
              <Col span={4}>
                <Select allowClear placeholder="Lọc theo độ khó" style={{ width: "100%" }} value={filterDoKho} onChange={v => setFilterDoKho(v)}>
                  {DoKhoList.map(d => <Option key={d} value={d}>{d}</Option>)}
                </Select>
              </Col>
              <Col span={5}>
                <Select allowClear placeholder="Lọc theo khối" style={{ width: "100%" }} value={filterKhoi} onChange={v => setFilterKhoi(v)}>
                  {khoiList.map(k => <Option key={k.Id} value={k.Id}>{k.TenKhoi}</Option>)}
                </Select>
              </Col>
              <Col span={6}>
                <Input
                  prefix={<SearchOutlined />}
                  placeholder="Tìm theo nội dung..."
                  value={filterText}
                  onChange={e => setFilterText(e.target.value)}
                  allowClear
                />
              </Col>
              <Col span={4}>
                <Button onClick={() => { setFilterMon(undefined); setFilterDoKho(undefined); setFilterKhoi(undefined); setFilterText(""); }}>
                  Xóa bộ lọc
                </Button>
              </Col>
            </Row>
            <Table
              columns={cauColumns}
              dataSource={filteredCauList}
              rowKey="Id"
              pagination={{ pageSize: 8, showTotal: t => `${t} câu hỏi` }}
              size="small"
            />
          </Card>
        </TabPane>

        {/* ===== TAB 3: CẤU TRÚC ĐỀ THI ===== */}
        <TabPane tab="Cấu trúc đề thi" key="3">
          <Card title="Tạo cấu trúc đề thi mới" size="small" style={{ marginBottom: 16 }}>
            <Row gutter={8} style={{ marginBottom: 12 }}>
              <Col span={9}>
                <Input
                  placeholder="Tên cấu trúc (VD: Đề cuối kỳ môn CNPM)"
                  value={tenCauTruc}
                  onChange={e => setTenCauTruc(e.target.value)}
                />
              </Col>
              <Col span={7}>
                <Select placeholder="Môn học" style={{ width: "100%" }} value={monCauTruc} onChange={v => setMonCauTruc(v)}>
                  {monList.map(m => <Option key={m.Id} value={m.Id}>{m.TenMon}</Option>)}
                </Select>
              </Col>
            </Row>

            <Divider style={{ margin: "8px 0" }}>Phân bố câu hỏi theo khối kiến thức</Divider>

            <Row gutter={8} style={{ marginBottom: 6 }}>
              <Col span={5}><Text strong>Khối kiến thức</Text></Col>
              <Col span={4}><Text strong style={{ color: DoKhoColor["Dễ"] }}>Câu Dễ</Text></Col>
              <Col span={4}><Text strong style={{ color: DoKhoColor["Trung bình"] }}>Câu Trung bình</Text></Col>
              <Col span={4}><Text strong style={{ color: DoKhoColor["Khó"] }}>Câu Khó</Text></Col>
              <Col span={4}><Text strong style={{ color: DoKhoColor["Rất khó"] }}>Câu Rất khó</Text></Col>
              <Col span={3} />
            </Row>

            {cauTrucRows.map((row, idx) => (
              <Row key={idx} gutter={8} style={{ marginBottom: 8 }}>
                <Col span={5}>
                  <Select
                    placeholder="Chọn khối"
                    style={{ width: "100%" }}
                    value={row.khoiId}
                    onChange={v => updateRow(idx, "khoiId", v)}
                  >
                    {khoiList.map(k => <Option key={k.Id} value={k.Id}>{k.TenKhoi}</Option>)}
                  </Select>
                </Col>
                <Col span={4}>
                  <InputNumber min={0} style={{ width: "100%" }} value={row.soDeRow} onChange={v => updateRow(idx, "soDeRow", v || 0)} />
                </Col>
                <Col span={4}>
                  <InputNumber min={0} style={{ width: "100%" }} value={row.soTBRow} onChange={v => updateRow(idx, "soTBRow", v || 0)} />
                </Col>
                <Col span={4}>
                  <InputNumber min={0} style={{ width: "100%" }} value={row.soKhoRow} onChange={v => updateRow(idx, "soKhoRow", v || 0)} />
                </Col>
                <Col span={4}>
                  <InputNumber min={0} style={{ width: "100%" }} value={row.soRatKhoRow} onChange={v => updateRow(idx, "soRatKhoRow", v || 0)} />
                </Col>
                <Col span={3}>
                  {cauTrucRows.length > 1 && (
                    <Button danger size="small" icon={<DeleteOutlined />} onClick={() => xoaRow(idx)} />
                  )}
                </Col>
              </Row>
            ))}

            <Space style={{ marginTop: 8 }}>
              <Button icon={<PlusOutlined />} onClick={themRowCauTruc}>Thêm khối</Button>
              <Button type="primary" onClick={luuCauTruc}>Lưu cấu trúc</Button>
            </Space>
          </Card>

          <Card title="Danh sách cấu trúc đã lưu" size="small">
            <Table
              columns={cauTrucColumns}
              dataSource={cauTrucList}
              rowKey="Id"
              pagination={{ pageSize: 6 }}
              size="small"
            />
          </Card>
        </TabPane>

        {/* ===== TAB 4: TẠO ĐỀ THI ===== */}
        <TabPane tab="Tạo đề thi" key="4">
          <Row gutter={16}>
            <Col span={12}>
              <Card title="Tạo đề từ cấu trúc có sẵn" size="small">
                <Text type="secondary" style={{ display: "block", marginBottom: 8 }}>
                  Chọn cấu trúc đề đã lưu, hệ thống tự động chọn ngẫu nhiên câu hỏi
                  đúng theo phân bố khối và độ khó.
                </Text>
                <Select
                  placeholder="Chọn cấu trúc đề"
                  style={{ width: "100%", marginBottom: 12 }}
                  value={cauTrucChon}
                  onChange={v => setCauTrucChon(v)}
                >
                  {cauTrucList.map(ct => (
                    <Option key={ct.Id} value={ct.Id}>
                      {ct.TenCauTruc} — {monList.find(m => m.Id === ct.MonId)?.TenMon}
                    </Option>
                  ))}
                </Select>

                {cauTrucChon && (() => {
                  const ct = cauTrucList.find(c => c.Id === cauTrucChon);
                  if (!ct) return null;
                  return (
                    <div style={{ background: "#f5f5f5", padding: 8, borderRadius: 4, marginBottom: 12 }}>
                      <Text strong>Chi tiết cấu trúc:</Text>
                      {ct.CauTrucKhoiList.map(k => (
                        <div key={k.khoiId} style={{ marginTop: 4 }}>
                          <Text type="secondary">
                            {khoiList.find(kb => kb.Id === k.khoiId)?.TenKhoi}:{" "}
                          </Text>
                          <Space size={4}>
                            {k.doKhoList.map(d => (
                              <Tag key={d.doKho} color={DoKhoColor[d.doKho]}>{d.doKho}: {d.soCau}</Tag>
                            ))}
                          </Space>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <Button type="primary" onClick={taoDetuCauTruc} style={{ width: "100%" }}>
                  Tạo đề từ cấu trúc
                </Button>
              </Card>
            </Col>

            <Col span={12}>
              <Card title="Tạo đề nhanh (không theo khối)" size="small">
                <Text type="secondary" style={{ display: "block", marginBottom: 8 }}>
                  Chọn môn và số câu theo từng mức độ khó, hệ thống chọn ngẫu nhiên
                  từ toàn bộ ngân hàng của môn.
                </Text>
                <Select
                  placeholder="Chọn môn học"
                  style={{ width: "100%", marginBottom: 12 }}
                  value={monTaoDe}
                  onChange={v => setMonTaoDe(v)}
                >
                  {monList.map(m => <Option key={m.Id} value={m.Id}>{m.TenMon}</Option>)}
                </Select>
                <Row gutter={8}>
                  <Col span={6}>
                    <Text style={{ color: DoKhoColor["Dễ"] }}>Dễ</Text>
                    <InputNumber min={0} style={{ width: "100%", marginTop: 4 }} value={soDe} onChange={v => setSoDe(v || 0)} />
                  </Col>
                  <Col span={6}>
                    <Text style={{ color: DoKhoColor["Trung bình"] }}>Trung bình</Text>
                    <InputNumber min={0} style={{ width: "100%", marginTop: 4 }} value={soTB} onChange={v => setSoTB(v || 0)} />
                  </Col>
                  <Col span={6}>
                    <Text style={{ color: DoKhoColor["Khó"] }}>Khó</Text>
                    <InputNumber min={0} style={{ width: "100%", marginTop: 4 }} value={soKho} onChange={v => setSoKho(v || 0)} />
                  </Col>
                  <Col span={6}>
                    <Text style={{ color: DoKhoColor["Rất khó"] }}>Rất khó</Text>
                    <InputNumber min={0} style={{ width: "100%", marginTop: 4 }} value={soRatKho} onChange={v => setSoRatKho(v || 0)} />
                  </Col>
                </Row>
                <Button type="primary" onClick={taoDeTrucTiep} style={{ width: "100%", marginTop: 12 }}>
                  Tạo đề
                </Button>
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* ===== TAB 5: DANH SÁCH ĐỀ THI ===== */}
        <TabPane tab={`Danh sách đề thi (${deList.length})`} key="5">
          <Card size="small">
            <Table
              columns={deColumns}
              dataSource={deList}
              rowKey="Id"
              pagination={{ pageSize: 8, showTotal: t => `${t} đề thi` }}
              size="small"
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* ===== MODAL SỬA ĐỀ ===== */}
      <Modal
        visible={editModalVisible}
        title={`Sửa đề — ${editingDe ? monList.find(m => m.Id === editingDe.MonId)?.TenMon : ""}`}
        onCancel={() => { setEditModalVisible(false); setEditingDe(null); }}
        onOk={luuSuaDe}
        okText="Lưu & tái tạo"
        cancelText="Hủy"
      >
        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          Nhập số câu mong muốn theo từng mức độ. Hệ thống sẽ chọn lại ngẫu nhiên từ ngân hàng.
        </Text>
        <Row gutter={8}>
          <Col span={6}>
            <Text style={{ color: DoKhoColor["Dễ"] }}>Dễ</Text>
            <InputNumber min={0} value={editSoDe} onChange={v => setEditSoDe(v || 0)} style={{ width: "100%", marginTop: 4 }} />
          </Col>
          <Col span={6}>
            <Text style={{ color: DoKhoColor["Trung bình"] }}>Trung bình</Text>
            <InputNumber min={0} value={editSoTB} onChange={v => setEditSoTB(v || 0)} style={{ width: "100%", marginTop: 4 }} />
          </Col>
          <Col span={6}>
            <Text style={{ color: DoKhoColor["Khó"] }}>Khó</Text>
            <InputNumber min={0} value={editSoKho} onChange={v => setEditSoKho(v || 0)} style={{ width: "100%", marginTop: 4 }} />
          </Col>
          <Col span={6}>
            <Text style={{ color: DoKhoColor["Rất khó"] }}>Rất khó</Text>
            <InputNumber min={0} value={editSoRatKho} onChange={v => setEditSoRatKho(v || 0)} style={{ width: "100%", marginTop: 4 }} />
          </Col>
        </Row>
        <Divider />
        <Text type="secondary">
          Lưu ý: Nếu số câu yêu cầu vượt quá số câu trong ngân hàng, hệ thống sẽ báo lỗi và không lưu.
        </Text>
      </Modal>

      {/* ===== MODAL XEM ĐỀ ===== */}
      <Modal
        visible={viewModalVisible}
        title={`Xem đề thi — ${viewingDe ? monList.find(m => m.Id === viewingDe.MonId)?.TenMon : ""}`}
        onCancel={() => { setViewModalVisible(false); setViewingDe(null); }}
        footer={
          <Button onClick={() => { setViewModalVisible(false); setViewingDe(null); }}>Đóng</Button>
        }
        width={700}
      >
        {viewingDe && (
          <>
            <Text type="secondary">
              Tổng số câu: {viewingDe.CauHoi.length} | Ngày tạo: {new Date(viewingDe.CreatedAt).toLocaleDateString("vi-VN")}
            </Text>
            <Divider style={{ margin: "8px 0" }} />
            {viewingDe.CauHoi.map((c, idx) => (
              <div
                key={c.Id}
                style={{
                  marginBottom: 10,
                  padding: "8px 12px",
                  background: "#fafafa",
                  borderRadius: 4,
                  borderLeft: `3px solid ${DoKhoBorderColor[c.DoKho] || "#d9d9d9"}`,
                }}
              >
                <Space style={{ marginBottom: 4 }}>
                  <Text strong>Câu {idx + 1}.</Text>
                  <Tag color={DoKhoColor[c.DoKho]}>{c.DoKho}</Tag>
                  <Tag>{khoiList.find(k => k.Id === c.KhoiId)?.TenKhoi}</Tag>
                </Space>
                <div><Text>{c.NoiDung}</Text></div>
              </div>
            ))}
          </>
        )}
      </Modal>
    </>
  );
};

export default IndexPage;