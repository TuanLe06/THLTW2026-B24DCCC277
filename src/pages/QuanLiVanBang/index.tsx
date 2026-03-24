import { useState } from "react";
import {Card, Input, Button, Table, Select, InputNumber,message, DatePicker, Row, Col, Tag, Modal} from "antd";
import moment from "moment";
import { SoVanBang, QuyetDinh, TruongTuyChinh, VanBang } from "@/models/vanbang";

type Role = "chuyenvien" | "nguoidung";

const App = () => {
  const [role, setRole] = useState<Role>("chuyenvien");

  const [dsSo, setDsSo] = useState<SoVanBang[]>([]);
  const [dsQD, setDsQD] = useState<QuyetDinh[]>([]);
  const [dsField, setDsField] = useState<TruongTuyChinh[]>([]);
  const [dsVB, setDsVB] = useState<VanBang[]>([]);

  // ===== SỔ VĂN BẰNG =====
  const [nam, setNam] = useState<number>();
  const [editSoId, setEditSoId] = useState<number | null>(null);

  const luuSo = () => {
    if (!nam) return message.error("Nhập năm");
    if (editSoId !== null) {
      setDsSo(dsSo.map(s => s.Id === editSoId ? { ...s, Nam: nam } : s));
      message.success("Đã cập nhật sổ");
      setEditSoId(null);
    } else {
      if (dsSo.some(s => s.Nam === nam)) return message.error("Năm này đã có sổ");
      setDsSo([...dsSo, { Id: Date.now(), Nam: nam, CurrentSo: 0 }]);
      message.success("Đã thêm sổ");
    }
    setNam(undefined);
  };

  const xoaSo = (id: number) => {
    if (dsQD.some(q => q.SoId === id)) return message.error("Sổ đang có quyết định, không thể xóa");
    setDsSo(dsSo.filter(s => s.Id !== id));
  };

  // ===== QUYẾT ĐỊNH =====
  const [soQD, setSoQD] = useState("");
  const [ngayQD, setNgayQD] = useState("");
  const [trichYeu, setTrichYeu] = useState("");
  const [soIdQD, setSoIdQD] = useState<number>();
  const [editQdId, setEditQdId] = useState<number | null>(null);

  const resetQDForm = () => { setSoQD(""); setNgayQD(""); setTrichYeu(""); setSoIdQD(undefined); setEditQdId(null); };

  const luuQD = () => {
    if (!soQD || !soIdQD || !ngayQD) return message.error("Nhập đầy đủ thông tin quyết định");
    if (editQdId !== null) {
      setDsQD(dsQD.map(q => q.Id === editQdId ? { ...q, SoQD: soQD, Ngay: ngayQD, TrichYeu: trichYeu, SoId: soIdQD } : q));
      message.success("Đã cập nhật quyết định");
    } else {
      setDsQD([...dsQD, { Id: Date.now(), SoQD: soQD, Ngay: ngayQD, TrichYeu: trichYeu, SoId: soIdQD, LuotTraCuu: 0 }]);
      message.success("Đã thêm quyết định");
    }
    resetQDForm();
  };

  const xoaQD = (id: number) => {
    if (dsVB.some(v => v.QuyetDinhId === id)) return message.error("Quyết định đang có văn bằng, không thể xóa");
    setDsQD(dsQD.filter(q => q.Id !== id));
  };

  // ===== TRƯỜNG TÙY CHỈNH =====
  const [tenField, setTenField] = useState("");
  const [kieu, setKieu] = useState<any>("string");
  const [editFieldId, setEditFieldId] = useState<number | null>(null);

  const resetFieldForm = () => { setTenField(""); setKieu("string"); setEditFieldId(null); };

  const luuField = () => {
    if (!tenField || !kieu) return message.error("Nhập tên và kiểu dữ liệu");
    if (editFieldId !== null) {
      setDsField(dsField.map(f => f.Id === editFieldId ? { ...f, Ten: tenField, Kieu: kieu } : f));
      message.success("Đã cập nhật trường");
    } else {
      setDsField([...dsField, { Id: Date.now(), Ten: tenField, Kieu: kieu }]);
      message.success("Đã thêm trường");
    }
    resetFieldForm();
  };

  const xoaField = (id: number) => setDsField(dsField.filter(f => f.Id !== id));

  // ===== VĂN BẰNG =====
  const [msv, setMsv] = useState("");
  const [hoTen, setHoTen] = useState("");
  const [soHieu, setSoHieu] = useState("");
  const [ngaySinh, setNgaySinh] = useState("");
  const [soIdVB, setSoIdVB] = useState<number>();
  const [qdId, setQdId] = useState<number>();
  const [dynamicData, setDynamicData] = useState<Record<string, any>>({});

  // Lọc quyết định theo sổ đã chọn
  const dsQDTheoso = soIdVB ? dsQD.filter(q => q.SoId === soIdVB) : dsQD;

  const taoVB = () => {
    if (!msv || !hoTen || !soHieu || !ngaySinh || !soIdVB || !qdId)
      return message.error("Nhập đầy đủ thông tin văn bằng");

    const so = dsSo.find(s => s.Id === soIdVB);
    if (!so) return;

    const newSoVaoSo = so.CurrentSo + 1;
    setDsSo(dsSo.map(s => s.Id === so.Id ? { ...s, CurrentSo: newSoVaoSo } : s));

    setDsVB([...dsVB, {
      Id: Date.now(),
      SoVaoSo: newSoVaoSo,
      SoHieu: soHieu,
      MSV: msv,
      HoTen: hoTen,
      NgaySinh: ngaySinh,
      SoId: soIdVB,
      QuyetDinhId: qdId,
      DuLieuThem: dynamicData,
    }]);

    // Reset form
    setMsv(""); setHoTen(""); setSoHieu(""); setNgaySinh("");
    setSoIdVB(undefined); setQdId(undefined); setDynamicData({});
    message.success("Tạo văn bằng thành công");
  };

  // ===== TRA CỨU =====
  const [search, setSearch] = useState<Record<string, string>>({});
  const [ketQua, setKetQua] = useState<VanBang[]>([]);
  const [detailVB, setDetailVB] = useState<VanBang | null>(null);

  const traCuu = () => {
    const filled = Object.entries(search).filter(([, v]) => v && v.trim() !== "");
    if (filled.length < 2) return message.error("Nhập ít nhất 2 tham số tìm kiếm");

    const rs = dsVB.filter(v =>
      (!search.SoHieu || v.SoHieu.toLowerCase().includes(search.SoHieu.toLowerCase())) &&
      (!search.SoVaoSo || String(v.SoVaoSo) === search.SoVaoSo) &&
      (!search.MSV || v.MSV.toLowerCase().includes(search.MSV.toLowerCase())) &&
      (!search.HoTen || v.HoTen.toLowerCase().includes(search.HoTen.toLowerCase())) &&
      (!search.NgaySinh || v.NgaySinh === search.NgaySinh)
    );

    if (rs.length === 0) return message.warning("Không tìm thấy kết quả");
    message.success(`Tìm thấy ${rs.length} kết quả`);
    setKetQua(rs);

    // Tăng lượt tra cứu theo quyết định
    const qdIds = [...new Set(rs.map(v => v.QuyetDinhId))];
    setDsQD(prev => prev.map(q =>
      qdIds.includes(q.Id) ? { ...q, LuotTraCuu: q.LuotTraCuu + 1 } : q
    ));
  };

  const renderDynamicInput = (f: TruongTuyChinh) => {
    if (f.Kieu === "number") {
      return (
        <InputNumber key={f.Id} style={{ width: "100%", marginBottom: 8 }}
          placeholder={f.Ten}
          value={dynamicData[f.Ten]}
          onChange={v => setDynamicData({ ...dynamicData, [f.Ten]: v })}
        />
      );
    }
    if (f.Kieu === "date") {
      return (
        <DatePicker key={f.Id} style={{ width: "100%", marginBottom: 8 }}
          placeholder={f.Ten}
          value={dynamicData[f.Ten] ? moment(dynamicData[f.Ten], "YYYY-MM-DD") : null}
          onChange={d => setDynamicData({ ...dynamicData, [f.Ten]: d ? d.format("YYYY-MM-DD") : "" })}
        />
      );
    }
    return (
      <Input key={f.Id} style={{ marginBottom: 8 }}
        placeholder={f.Ten}
        value={dynamicData[f.Ten] || ""}
        onChange={e => setDynamicData({ ...dynamicData, [f.Ten]: e.target.value })}
      />
    );
  };

  return (
    <div style={{ padding: 20 }}>

      {/* ROLE BUTTONS */}
      <div style={{ marginBottom: 16 }}>
        <Button type={role === "chuyenvien" ? "primary" : "default"} onClick={() => setRole("chuyenvien")} style={{ marginRight: 8 }}>
          Chuyên viên
        </Button>
        <Button type={role === "nguoidung" ? "primary" : "default"} onClick={() => setRole("nguoidung")}>
          Tra cứu
        </Button>
      </div>

      {/* ============ CHUYÊN VIÊN ============ */}
      {role === "chuyenvien" && (
        <>
          <Row gutter={16}>
            {/* SỔ VĂN BẰNG */}
            <Col span={8}>
              <Card title="Sổ văn bằng">
                <InputNumber style={{ width: "100%", marginBottom: 8 }} placeholder="Năm"
                  value={nam} onChange={v => setNam(v ? Number(v) : undefined)} />
                <Button type="primary" onClick={luuSo} style={{ marginRight: 8 }}>
                  {editSoId ? "Lưu" : "Thêm"}
                </Button>
                {editSoId && <Button onClick={() => { setEditSoId(null); setNam(undefined); }}>Hủy</Button>}
                <Table rowKey="Id" dataSource={dsSo} size="small" style={{ marginTop: 12 }}
                  columns={[
                    { title: "Năm", dataIndex: "Nam" },
                    { title: "Số hiện tại", dataIndex: "CurrentSo" },
                    {
                      title: "", render: (_, r) => (
                        <>
                          <Button size="small" style={{ marginRight: 4 }}
                            onClick={() => { setEditSoId(r.Id); setNam(r.Nam); }}>Sửa</Button>
                          <Button size="small" danger onClick={() => xoaSo(r.Id)}>Xóa</Button>
                        </>
                      )
                    },
                  ]}
                />
              </Card>
            </Col>

            {/* QUYẾT ĐỊNH */}
            <Col span={16}>
              <Card title="Quyết định tốt nghiệp">
                <Row gutter={8} style={{ marginBottom: 8 }}>
                  <Col span={6}>
                    <Input placeholder="Số QĐ" value={soQD} onChange={e => setSoQD(e.target.value)} />
                  </Col>
                  <Col span={6}>
                    <DatePicker style={{ width: "100%" }} placeholder="Ngày ban hành"
                      value={ngayQD ? moment(ngayQD, "YYYY-MM-DD") : null}
                      onChange={d => setNgayQD(d ? d.format("YYYY-MM-DD") : "")} />
                  </Col>
                  <Col span={6}>
                    <Select style={{ width: "100%" }} placeholder="Sổ văn bằng"
                      value={soIdQD} onChange={setSoIdQD}>
                      {dsSo.map(s => <Select.Option key={s.Id} value={s.Id}>{s.Nam}</Select.Option>)}
                    </Select>
                  </Col>
                  <Col span={6}>
                    <Input placeholder="Trích yếu" value={trichYeu} onChange={e => setTrichYeu(e.target.value)} />
                  </Col>
                </Row>
                <Button type="primary" onClick={luuQD} style={{ marginRight: 8 }}>
                  {editQdId ? "Lưu" : "Thêm"}
                </Button>
                {editQdId && <Button onClick={resetQDForm}>Hủy</Button>}
                <Table rowKey="Id" dataSource={dsQD} size="small" style={{ marginTop: 12 }}
                  columns={[
                    { title: "Số QĐ", dataIndex: "SoQD" },
                    { title: "Ngày", dataIndex: "Ngay" },
                    { title: "Trích yếu", dataIndex: "TrichYeu" },
                    { title: "Sổ", render: (_, r) => dsSo.find(s => s.Id === r.SoId)?.Nam },
                    { title: "Lượt tra cứu", dataIndex: "LuotTraCuu" },
                    {
                      title: "", render: (_, r) => (
                        <>
                          <Button size="small" style={{ marginRight: 4 }} onClick={() => {
                            setEditQdId(r.Id); setSoQD(r.SoQD); setNgayQD(r.Ngay);
                            setTrichYeu(r.TrichYeu); setSoIdQD(r.SoId);
                          }}>Sửa</Button>
                          <Button size="small" danger onClick={() => xoaQD(r.Id)}>Xóa</Button>
                        </>
                      )
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={16} style={{ marginTop: 16 }}>
            {/* TRƯỜNG TÙY CHỈNH */}
            <Col span={8}>
              <Card title="Cấu hình trường thông tin">
                <Input placeholder="Tên trường" value={tenField}
                  onChange={e => setTenField(e.target.value)} style={{ marginBottom: 8 }} />
                <Select style={{ width: "100%", marginBottom: 8 }} value={kieu} onChange={setKieu}>
                  <Select.Option value="string">String</Select.Option>
                  <Select.Option value="number">Number</Select.Option>
                  <Select.Option value="date">Date</Select.Option>
                </Select>
                <Button type="primary" onClick={luuField} style={{ marginRight: 8 }}>
                  {editFieldId ? "Lưu" : "Thêm"}
                </Button>
                {editFieldId && <Button onClick={resetFieldForm}>Hủy</Button>}
                <Table rowKey="Id" dataSource={dsField} size="small" style={{ marginTop: 12 }}
                  columns={[
                    { title: "Tên", dataIndex: "Ten" },
                    { title: "Kiểu", dataIndex: "Kieu", render: v => <Tag>{v}</Tag> },
                    {
                      title: "", render: (_, r) => (
                        <>
                          <Button size="small" style={{ marginRight: 4 }} onClick={() => {
                            setEditFieldId(r.Id); setTenField(r.Ten); setKieu(r.Kieu);
                          }}>Sửa</Button>
                          <Button size="small" danger onClick={() => xoaField(r.Id)}>Xóa</Button>
                        </>
                      )
                    },
                  ]}
                />
              </Card>
            </Col>

            {/* TẠO VĂN BẰNG */}
            <Col span={16}>
              <Card title="Thêm văn bằng">
                <Row gutter={8}>
                  <Col span={6}>
                    <Input placeholder="MSV" value={msv} onChange={e => setMsv(e.target.value)} style={{ marginBottom: 8 }} />
                  </Col>
                  <Col span={6}>
                    <Input placeholder="Họ tên" value={hoTen} onChange={e => setHoTen(e.target.value)} style={{ marginBottom: 8 }} />
                  </Col>
                  <Col span={6}>
                    <Input placeholder="Số hiệu" value={soHieu} onChange={e => setSoHieu(e.target.value)} style={{ marginBottom: 8 }} />
                  </Col>
                  <Col span={6}>
                    <DatePicker style={{ width: "100%" }} placeholder="Ngày sinh"
                      value={ngaySinh ? moment(ngaySinh, "YYYY-MM-DD") : null}
                      onChange={d => setNgaySinh(d ? d.format("YYYY-MM-DD") : "")} />
                  </Col>
                  <Col span={12}>
                    <Select style={{ width: "100%", marginBottom: 8 }} placeholder="Sổ văn bằng"
                      value={soIdVB} onChange={v => { setSoIdVB(v); setQdId(undefined); }}>
                      {dsSo.map(s => <Select.Option key={s.Id} value={s.Id}>{s.Nam}</Select.Option>)}
                    </Select>
                  </Col>
                  <Col span={12}>
                    <Select style={{ width: "100%", marginBottom: 8 }} placeholder="Quyết định"
                      value={qdId} onChange={setQdId}>
                      {dsQDTheoso.map(q => <Select.Option key={q.Id} value={q.Id}>{q.SoQD} – {q.Ngay}</Select.Option>)}
                    </Select>
                  </Col>
                </Row>

                {/* Dynamic fields */}
                {dsField.map(f => (
                  <div key={f.Id}>{renderDynamicInput(f)}</div>
                ))}

                <Button type="primary" onClick={taoVB}>Tạo văn bằng</Button>

                <Table rowKey="Id" dataSource={dsVB} size="small" style={{ marginTop: 16 }}
                  columns={[
                    { title: "Số vào sổ", dataIndex: "SoVaoSo" },
                    { title: "Số hiệu", dataIndex: "SoHieu" },
                    { title: "MSV", dataIndex: "MSV" },
                    { title: "Họ tên", dataIndex: "HoTen" },
                    { title: "Ngày sinh", dataIndex: "NgaySinh" },
                    { title: "QĐ", render: (_, r) => dsQD.find(q => q.Id === r.QuyetDinhId)?.SoQD },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* ============ TRA CỨU ============ */}
      {role === "nguoidung" && (
        <Card title="Tra cứu văn bằng">
          <Row gutter={8} style={{ marginBottom: 8 }}>
            <Col span={4}>
              <Input placeholder="Số hiệu VB"
                value={search.SoHieu || ""}
                onChange={e => setSearch({ ...search, SoHieu: e.target.value })} />
            </Col>
            <Col span={4}>
              <Input placeholder="Số vào sổ"
                value={search.SoVaoSo || ""}
                onChange={e => setSearch({ ...search, SoVaoSo: e.target.value })} />
            </Col>
            <Col span={4}>
              <Input placeholder="MSV"
                value={search.MSV || ""}
                onChange={e => setSearch({ ...search, MSV: e.target.value })} />
            </Col>
            <Col span={4}>
              <Input placeholder="Họ tên"
                value={search.HoTen || ""}
                onChange={e => setSearch({ ...search, HoTen: e.target.value })} />
            </Col>
            <Col span={4}>
              <DatePicker style={{ width: "100%" }} placeholder="Ngày sinh"
                value={search.NgaySinh ? moment(search.NgaySinh, "YYYY-MM-DD") : null}
                onChange={d => setSearch({ ...search, NgaySinh: d ? d.format("YYYY-MM-DD") : "" })} />
            </Col>
            <Col span={4}>
              <Button type="primary" onClick={traCuu} block>Tra cứu</Button>
            </Col>
          </Row>
          <p style={{ color: "#888", fontSize: 12 }}>* Nhập ít nhất 2 tham số</p>

          <Table rowKey="Id" dataSource={ketQua} size="small"
            columns={[
              { title: "Số vào sổ", dataIndex: "SoVaoSo" },
              { title: "Số hiệu", dataIndex: "SoHieu" },
              { title: "MSV", dataIndex: "MSV" },
              { title: "Họ tên", dataIndex: "HoTen" },
              { title: "Ngày sinh", dataIndex: "NgaySinh" },
              {
                title: "Quyết định",
                render: (_, r) => {
                  const qd = dsQD.find(q => q.Id === r.QuyetDinhId);
                  return qd ? `${qd.SoQD} (${qd.Ngay})` : "—";
                }
              },
              {
                title: "Chi tiết",
                render: (_, r) => (
                  <Button size="small" onClick={() => setDetailVB(r)}>Xem</Button>
                )
              },
            ]}
          />
        </Card>
      )}

      {/* MODAL CHI TIẾT VĂN BẰNG */}
      <Modal
        title="Chi tiết văn bằng"
        visible={!!detailVB}
        onCancel={() => setDetailVB(null)}
        footer={<Button onClick={() => setDetailVB(null)}>Đóng</Button>}
      >
        {detailVB && (() => {
          const qd = dsQD.find(q => q.Id === detailVB.QuyetDinhId);
          const so = dsSo.find(s => s.Id === detailVB.SoId);
          return (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              {[
                ["Số vào sổ", detailVB.SoVaoSo],
                ["Số hiệu văn bằng", detailVB.SoHieu],
                ["MSV", detailVB.MSV],
                ["Họ tên", detailVB.HoTen],
                ["Ngày sinh", detailVB.NgaySinh],
                ["Sổ văn bằng", so?.Nam],
                ["Số quyết định", qd?.SoQD],
                ["Ngày ban hành QĐ", qd?.Ngay],
                ["Trích yếu QĐ", qd?.TrichYeu],
                ...Object.entries(detailVB.DuLieuThem).map(([k, v]) => [k, v]),
              ].map(([label, value]) => (
                <tr key={String(label)} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "6px 8px", color: "#888", width: "40%" }}>{label}</td>
                  <td style={{ padding: "6px 8px", fontWeight: 500 }}>{String(value ?? "—")}</td>
                </tr>
              ))}
            </table>
          );
        })()}
      </Modal>

    </div>
  );
};

export default App;