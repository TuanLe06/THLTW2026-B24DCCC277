import { useState } from "react";
import {Row, Col, Card, Input, Button, InputNumber,Table, Tag, message, DatePicker, TimePicker, Rate, Modal} from "antd";
import dayjs from "dayjs";
import { NhanVien, DichVu, LichHen, DanhGia, VaiTro } from "@/models/dichvu";

const App = () => {
  const [role, setRole] = useState<VaiTro>("admin");
  const [dsNhanVien, setDsNhanVien] = useState<NhanVien[]>([]);
  const [dsDichVu, setDsDichVu] = useState<DichVu[]>([]);
  const [dsLich, setDsLich] = useState<LichHen[]>([]);
  const [dsDanhGia, setDsDanhGia] = useState<DanhGia[]>([]);

  // ===== INPUT NHÂN VIÊN =====
  const [tenNv, setTenNv] = useState("");
  const [gioBd, setGioBd] = useState<number>(8);
  const [gioKt, setGioKt] = useState<number>(17);
  const [max, setMax] = useState<number>(5);
  const [editNvId, setEditNvId] = useState<number | null>(null);

  // ===== INPUT DỊCH VỤ =====
  const [tenDv, setTenDv] = useState("");
  const [gia, setGia] = useState<number>(0);
  const [tg, setTg] = useState<number>(30);
  const [editDvId, setEditDvId] = useState<number | null>(null);

  // ===== INPUT ĐẶT LỊCH =====
  const [nvId, setNvId] = useState<number>();
  const [dvId, setDvId] = useState<number>();
  const [ngay, setNgay] = useState("");
  const [gio, setGio] = useState<number>();

  // ===== NHÂN VIÊN GIẢ LẬP LOGIN =====
  const [currentNvId, setCurrentNvId] = useState<number>();

  // ===== ĐÁNH GIÁ =====
  const [modalDgVisible, setModalDgVisible] = useState(false);
  const [dgLichId, setDgLichId] = useState<number | null>(null);
  const [dgSao, setDgSao] = useState(5);
  const [dgNoiDung, setDgNoiDung] = useState("");

  // ===== PHẢN HỒI =====
  const [modalPhVisible, setModalPhVisible] = useState(false);
  const [phDgId, setPhDgId] = useState<number | null>(null);
  const [phNoiDung, setPhNoiDung] = useState("");

  // ===== ADMIN: NHÂN VIÊN =====
  const resetNvForm = () => { setTenNv(""); setGioBd(8); setGioKt(17); setMax(5); setEditNvId(null); };

  const luuNv = () => {
    if (!tenNv) return message.error("Nhập tên nhân viên");
    if (gioBd >= gioKt) return message.error("Giờ bắt đầu phải nhỏ hơn giờ kết thúc");
    if (editNvId !== null) {
      setDsNhanVien(dsNhanVien.map(n =>
        n.Id === editNvId ? { ...n, Ten: tenNv, GioBatDau: gioBd, GioKetThuc: gioKt, SoKhachToiDa: max } : n
      ));
      message.success("Đã cập nhật");
    } else {
      setDsNhanVien([...dsNhanVien, { Id: Date.now(), Ten: tenNv, GioBatDau: gioBd, GioKetThuc: gioKt, SoKhachToiDa: max }]);
      message.success("Đã thêm nhân viên");
    }
    resetNvForm();
  };

  const xoaNv = (id: number) => {
    if (dsLich.some(l => l.NhanVienId === id)) return message.error("Nhân viên có lịch, không thể xóa");
    setDsNhanVien(dsNhanVien.filter(n => n.Id !== id));
  };

  // ===== ADMIN: DỊCH VỤ =====
  const resetDvForm = () => { setTenDv(""); setGia(0); setTg(30); setEditDvId(null); };

  const luuDv = () => {
    if (!tenDv) return message.error("Nhập tên dịch vụ");
    if (editDvId !== null) {
      setDsDichVu(dsDichVu.map(d =>
        d.Id === editDvId ? { ...d, Ten: tenDv, Gia: gia, ThoiGian: tg } : d
      ));
      message.success("Đã cập nhật");
    } else {
      setDsDichVu([...dsDichVu, { Id: Date.now(), Ten: tenDv, Gia: gia, ThoiGian: tg }]);
      message.success("Đã thêm dịch vụ");
    }
    resetDvForm();
  };

  const xoaDv = (id: number) => {
    if (dsLich.some(l => l.DichVuId === id)) return message.error("Dịch vụ có lịch, không thể xóa");
    setDsDichVu(dsDichVu.filter(d => d.Id !== id));
  };

  // ===== KIỂM TRA & ĐẶT LỊCH =====
  const datLich = () => {
    if (!nvId || !dvId || !ngay || gio === undefined) return message.error("Vui lòng điền đầy đủ");
    const nv = dsNhanVien.find(n => n.Id === nvId)!;
    if (gio < nv.GioBatDau || gio >= nv.GioKetThuc)
      return message.error(`Ngoài giờ làm (${nv.GioBatDau}h–${nv.GioKetThuc}h)`);
    const trung = dsLich.filter(l => l.NhanVienId === nvId && l.Ngay === ngay && l.Gio === gio && l.TrangThai !== "Huy");
    if (trung.length >= nv.SoKhachToiDa) return message.error("Khung giờ đã đủ khách");
    setDsLich([...dsLich, { Id: Date.now(), NhanVienId: nvId, DichVuId: dvId, Ngay: ngay, Gio: gio, TrangThai: "Cho" }]);
    message.success("Đặt lịch thành công!");
  };

  // ===== ĐỔI TRẠNG THÁI =====
  const doiTrangThai = (id: number, tt: any) =>
    setDsLich(dsLich.map(l => l.Id === id ? { ...l, TrangThai: tt } : l));

  // ===== ĐÁNH GIÁ =====
  const guiDanhGia = () => {
    if (!dgLichId) return;
    if (dsDanhGia.some(dg => dg.LichHenId === dgLichId)) {
      message.warning("Đã đánh giá rồi");
      return setModalDgVisible(false);
    }
    setDsDanhGia([...dsDanhGia, { Id: Date.now(), LichHenId: dgLichId, SoSao: dgSao, NoiDung: dgNoiDung }]);
    message.success("Cảm ơn bạn đã đánh giá!");
    setModalDgVisible(false);
  };

  // ===== PHẢN HỒI =====
  const guiPhanHoi = () => {
    setDsDanhGia(dsDanhGia.map(dg => dg.Id === phDgId ? { ...dg, PhanHoi: phNoiDung } : dg));
    message.success("Đã phản hồi");
    setModalPhVisible(false);
  };

  // ===== HELPERS =====
  const tenNvById = (id: number) => dsNhanVien.find(n => n.Id === id)?.Ten || "?";
  const tenDvById = (id: number) => dsDichVu.find(d => d.Id === id)?.Ten || "?";
  const mau = (tt: string) => ({ Cho: "gold", XacNhan: "blue", HoanThanh: "green", Huy: "red" }[tt] || "default");
  const tbDanhGia = (maNv: number) => {
    const ids = dsLich.filter(l => l.NhanVienId === maNv).map(l => l.Id);
    const dgs = dsDanhGia.filter(dg => ids.includes(dg.LichHenId));
    return dgs.length ? (dgs.reduce((s, d) => s + d.SoSao, 0) / dgs.length).toFixed(1) : null;
  };

  // ===== THỐNG KÊ =====
  const doanhThu = dsLich
    .filter(l => l.TrangThai === "HoanThanh")
    .reduce((s, l) => s + (dsDichVu.find(d => d.Id === l.DichVuId)?.Gia || 0), 0);

  const lichTheoNgay = Object.entries(
    dsLich.reduce((acc, l) => ({ ...acc, [l.Ngay]: (acc[l.Ngay] || 0) + 1 }), {} as Record<string, number>)
  ).map(([ngayKey, so]) => ({ ngay: ngayKey, so }));

  const dtTheoDv = dsDichVu.map(dv => ({
    ...dv,
    SoLich: dsLich.filter(l => l.DichVuId === dv.Id).length,
    DoanhThu: dsLich.filter(l => l.DichVuId === dv.Id && l.TrangThai === "HoanThanh").length * dv.Gia,
  }));

  const dtTheoNv = dsNhanVien.map(nv => ({
    ...nv,
    SoLich: dsLich.filter(l => l.NhanVienId === nv.Id).length,
    DoanhThu: dsLich.filter(l => l.NhanVienId === nv.Id && l.TrangThai === "HoanThanh")
      .reduce((s, l) => s + (dsDichVu.find(d => d.Id === l.DichVuId)?.Gia || 0), 0),
    DanhGiaTB: tbDanhGia(nv.Id),
  }));

  const roles: { key: VaiTro; label: string }[] = [
    { key: "admin", label: "Admin" },
    { key: "nhanvien", label: "Nhân viên" },
    { key: "khach", label: "Khách" },
  ];

  return (
    <div style={{ padding: 20 }}>

      {/* ROLE BUTTONS */}
      <div style={{ marginBottom: 16 }}>
        {roles.map(r => (
          <Button
            key={r.key}
            type={role === r.key ? "primary" : "default"}
            onClick={() => setRole(r.key)}
            style={{ marginRight: 8 }}
          >
            {r.label}
          </Button>
        ))}
      </div>

      {/* ============ ADMIN ============ */}
      {role === "admin" && (
        <>
          <Row gutter={16}>
            <Col span={12}>
              <Card title={`Nhân viên${editNvId ? " (Đang sửa)" : ""}`}>
                <Input placeholder="Tên" value={tenNv} onChange={e => setTenNv(e.target.value)} style={{ marginBottom: 8 }} />
                <Row gutter={8} style={{ marginBottom: 8 }}>
                  <Col span={8}>
                    <InputNumber style={{ width: "100%" }} placeholder="Giờ BD" min={0} max={23} value={gioBd} onChange={v => setGioBd(v ?? 8)} />
                  </Col>
                  <Col span={8}>
                    <InputNumber style={{ width: "100%" }} placeholder="Giờ KT" min={1} max={24} value={gioKt} onChange={v => setGioKt(v ?? 17)} />
                  </Col>
                  <Col span={8}>
                    <InputNumber style={{ width: "100%" }} placeholder="Max/giờ" min={1} value={max} onChange={v => setMax(v ?? 5)} />
                  </Col>
                </Row>
                <Button type="primary" onClick={luuNv} style={{ marginRight: 8 }}>{editNvId ? "Lưu" : "Thêm"}</Button>
                {editNvId && <Button onClick={resetNvForm}>Hủy</Button>}
                <Table
                  rowKey="Id" dataSource={dsNhanVien} size="small" style={{ marginTop: 12 }}
                  columns={[
                    { title: "Tên", dataIndex: "Ten" },
                    { title: "Ca làm", render: (_, r) => `${r.GioBatDau}h–${r.GioKetThuc}h` },
                    { title: "Max", dataIndex: "SoKhachToiDa" },
                    {
                      title: "ĐG TB", render: (_, r) => {
                        const tb = tbDanhGia(r.Id);
                        return tb ? `⭐ ${tb}` : "—";
                      }
                    },
                    {
                      title: "", render: (_, r) => (
                        <>
                          <Button size="small" onClick={() => { setEditNvId(r.Id); setTenNv(r.Ten); setGioBd(r.GioBatDau); setGioKt(r.GioKetThuc); setMax(r.SoKhachToiDa); }} style={{ marginRight: 4 }}>Sửa</Button>
                          <Button size="small" danger onClick={() => xoaNv(r.Id)}>Xóa</Button>
                        </>
                      )
                    },
                  ]}
                />
              </Card>
            </Col>

            <Col span={12}>
              <Card title={`Dịch vụ${editDvId ? " (Đang sửa)" : ""}`}>
                <Input placeholder="Tên" value={tenDv} onChange={e => setTenDv(e.target.value)} style={{ marginBottom: 8 }} />
                <Row gutter={8} style={{ marginBottom: 8 }}>
                  <Col span={12}>
                    <InputNumber style={{ width: "100%" }} placeholder="Giá (đ)" min={0} value={gia} onChange={v => setGia(v ?? 0)} />
                  </Col>
                  <Col span={12}>
                    <InputNumber style={{ width: "100%" }} placeholder="Thời gian (phút)" min={5} value={tg} onChange={v => setTg(v ?? 30)} />
                  </Col>
                </Row>
                <Button type="primary" onClick={luuDv} style={{ marginRight: 8 }}>{editDvId ? "Lưu" : "Thêm"}</Button>
                {editDvId && <Button onClick={resetDvForm}>Hủy</Button>}
                <Table
                  rowKey="Id" dataSource={dsDichVu} size="small" style={{ marginTop: 12 }}
                  columns={[
                    { title: "Tên", dataIndex: "Ten" },
                    { title: "Giá", render: (_, r) => `${r.Gia.toLocaleString()}đ` },
                    { title: "TG", render: (_, r) => `${r.ThoiGian} phút` },
                    {
                      title: "", render: (_, r) => (
                        <>
                          <Button size="small" onClick={() => { setEditDvId(r.Id); setTenDv(r.Ten); setGia(r.Gia); setTg(r.ThoiGian); }} style={{ marginRight: 4 }}>Sửa</Button>
                          <Button size="small" danger onClick={() => xoaDv(r.Id)}>Xóa</Button>
                        </>
                      )
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>

          {/* THỐNG KÊ */}
          <Card title="Thống kê" style={{ marginTop: 16 }}>
            <p>Tổng lịch: <b>{dsLich.length}</b> | Doanh thu: <b>{doanhThu.toLocaleString()}đ</b></p>
            <Row gutter={16}>
              <Col span={8}>
                <b>Theo ngày</b>
                <Table rowKey="ngay" size="small" dataSource={lichTheoNgay}
                  columns={[{ title: "Ngày", dataIndex: "ngay" }, { title: "Số lịch", dataIndex: "so" }]}
                />
              </Col>
              <Col span={8}>
                <b>Theo dịch vụ</b>
                <Table rowKey="Id" size="small" dataSource={dtTheoDv}
                  columns={[
                    { title: "Dịch vụ", dataIndex: "Ten" },
                    { title: "Số lịch", dataIndex: "SoLich" },
                    { title: "Doanh thu", render: (_, r) => `${r.DoanhThu.toLocaleString()}đ` },
                  ]}
                />
              </Col>
              <Col span={8}>
                <b>Theo nhân viên</b>
                <Table rowKey="Id" size="small" dataSource={dtTheoNv}
                  columns={[
                    { title: "Nhân viên", dataIndex: "Ten" },
                    { title: "Số lịch", dataIndex: "SoLich" },
                    { title: "Doanh thu", render: (_, r) => `${r.DoanhThu.toLocaleString()}đ` },
                    { title: "ĐG TB", render: (_, r) => r.DanhGiaTB ? `⭐ ${r.DanhGiaTB}` : "—" },
                  ]}
                />
              </Col>
            </Row>
          </Card>
        </>
      )}

      {/* ============ KHÁCH ============ */}
      {role === "khach" && (
        <Row gutter={16}>
          <Col span={8}>
            <Card title="Đặt lịch">
              <div style={{ marginBottom: 8 }}>
                <div style={{ marginBottom: 4 }}>Nhân viên:</div>
                {dsNhanVien.map(n => (
                  <Button key={n.Id} type={nvId === n.Id ? "primary" : "default"} size="small"
                    onClick={() => setNvId(n.Id)} style={{ marginRight: 4, marginBottom: 4 }}>
                    {n.Ten}
                  </Button>
                ))}
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ marginBottom: 4 }}>Dịch vụ:</div>
                {dsDichVu.map(d => (
                  <Button key={d.Id} type={dvId === d.Id ? "primary" : "default"} size="small"
                    onClick={() => setDvId(d.Id)} style={{ marginRight: 4, marginBottom: 4 }}>
                    {d.Ten} ({d.Gia.toLocaleString()}đ)
                  </Button>
                ))}
              </div>
              <DatePicker style={{ width: "100%", marginBottom: 8 }}
                onChange={d => d && setNgay(d.format("YYYY-MM-DD"))}
                disabledDate={d => d && d < dayjs().startOf("day")}
              />
              <TimePicker style={{ width: "100%", marginBottom: 12 }}
                format="HH:mm" minuteStep={30}
                onChange={t => t && setGio(t.hour())}
              />
              <Button type="primary" block onClick={datLich}>Đặt lịch</Button>
            </Card>
          </Col>

          <Col span={16}>
            <Card title="Lịch của tôi">
              <Table rowKey="Id" dataSource={dsLich} size="small"
                columns={[
                  { title: "Ngày", dataIndex: "Ngay" },
                  { title: "Giờ", render: (_, r) => `${r.Gio}:00` },
                  { title: "Nhân viên", render: (_, r) => tenNvById(r.NhanVienId) },
                  { title: "Dịch vụ", render: (_, r) => tenDvById(r.DichVuId) },
                  { title: "Trạng thái", render: (_, r) => <Tag color={mau(r.TrangThai)}>{r.TrangThai}</Tag> },
                  {
                    title: "Đánh giá", render: (_, r) => {
                      if (r.TrangThai !== "HoanThanh") return "—";
                      const daGui = dsDanhGia.some(dg => dg.LichHenId === r.Id);
                      if (daGui) return <Tag color="green">Đã đánh giá</Tag>;
                      return <Button size="small" onClick={() => { setDgLichId(r.Id); setDgSao(5); setDgNoiDung(""); setModalDgVisible(true); }}>⭐ Đánh giá</Button>;
                    }
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* ============ NHÂN VIÊN ============ */}
      {role === "nhanvien" && (
        <>
          <div style={{ marginBottom: 12 }}>
            <span style={{ marginRight: 8 }}>Bạn là:</span>
            {dsNhanVien.map(n => (
              <Button key={n.Id} type={currentNvId === n.Id ? "primary" : "default"} size="small"
                onClick={() => setCurrentNvId(n.Id)} style={{ marginRight: 6 }}>
                {n.Ten}
              </Button>
            ))}
          </div>

          {currentNvId && (
            <Row gutter={16}>
              <Col span={16}>
                <Card title="Lịch hẹn của tôi">
                  <Table rowKey="Id" dataSource={dsLich.filter(l => l.NhanVienId === currentNvId)} size="small"
                    columns={[
                      { title: "Ngày", dataIndex: "Ngay" },
                      { title: "Giờ", render: (_, r) => `${r.Gio}:00` },
                      { title: "Dịch vụ", render: (_, r) => tenDvById(r.DichVuId) },
                      { title: "Trạng thái", render: (_, r) => <Tag color={mau(r.TrangThai)}>{r.TrangThai}</Tag> },
                      {
                        title: "Xử lý", render: (_, r) => (
                          <>
                            {r.TrangThai === "Cho" && <Button size="small" onClick={() => doiTrangThai(r.Id, "XacNhan")} style={{ marginRight: 4 }}>Xác nhận</Button>}
                            {r.TrangThai === "XacNhan" && <Button size="small" type="primary" onClick={() => doiTrangThai(r.Id, "HoanThanh")} style={{ marginRight: 4 }}>Hoàn thành</Button>}
                            {(r.TrangThai === "Cho" || r.TrangThai === "XacNhan") && <Button size="small" danger onClick={() => doiTrangThai(r.Id, "Huy")}>Hủy</Button>}
                          </>
                        )
                      },
                    ]}
                  />
                </Card>
              </Col>

              <Col span={8}>
                <Card title="Đánh giá nhận được">
                  {(() => {
                    const ids = dsLich.filter(l => l.NhanVienId === currentNvId).map(l => l.Id);
                    const dgsNv = dsDanhGia.filter(dg => ids.includes(dg.LichHenId));
                    const tb = tbDanhGia(currentNvId);
                    return (
                      <>
                        {tb && <div style={{ marginBottom: 8 }}><Rate disabled allowHalf value={parseFloat(tb)} /> <b>{tb}/5</b> ({dgsNv.length} đánh giá)</div>}
                        {dgsNv.length === 0 && <p style={{ color: "#aaa" }}>Chưa có đánh giá</p>}
                        {dgsNv.map(dg => (
                          <Card size="small" key={dg.Id} style={{ marginBottom: 8 }}>
                            <Rate disabled value={dg.SoSao} style={{ fontSize: 12 }} />
                            <p style={{ margin: "4px 0" }}>{dg.NoiDung || <i style={{ color: "#aaa" }}>Không có nhận xét</i>}</p>
                            {(dg as any).PhanHoi
                              ? <div style={{ background: "#f5f5f5", padding: "4px 8px", borderRadius: 4, fontSize: 12 }}><b>Phản hồi:</b> {(dg as any).PhanHoi}</div>
                              : <Button size="small" style={{ marginTop: 4 }} onClick={() => { setPhDgId(dg.Id); setPhNoiDung(""); setModalPhVisible(true); }}>Phản hồi</Button>
                            }
                          </Card>
                        ))}
                      </>
                    );
                  })()}
                </Card>
              </Col>
            </Row>
          )}
        </>
      )}

      {/* MODAL ĐÁNH GIÁ */}
      <Modal title="Đánh giá dịch vụ" visible={modalDgVisible}
        onOk={guiDanhGia} onCancel={() => setModalDgVisible(false)}
        okText="Gửi" cancelText="Hủy"
      >
        <Rate value={dgSao} onChange={setDgSao} style={{ marginBottom: 12 }} />
        <Input.TextArea placeholder="Nhận xét (tùy chọn)" value={dgNoiDung}
          onChange={e => setDgNoiDung(e.target.value)} rows={3} />
      </Modal>

      {/* MODAL PHẢN HỒI */}
      <Modal title="Phản hồi đánh giá" visible={modalPhVisible}
        onOk={guiPhanHoi} onCancel={() => setModalPhVisible(false)}
        okText="Gửi" cancelText="Hủy"
      >
        <Input.TextArea placeholder="Nhập phản hồi..." value={phNoiDung}
          onChange={e => setPhNoiDung(e.target.value)} rows={3} />
      </Modal>

    </div>
  );
};

export default App;