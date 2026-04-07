import React, { useState, useMemo } from 'react';
import {Card, Row, Col, Select, Button, InputNumber, Progress,Tabs, Table, Modal, Form, Input, Rate, Tag, Statistic,Alert, Badge, Space, Typography, Tooltip, Popconfirm, Divider,message,} from 'antd';
import {PlusOutlined, DeleteOutlined, EditOutlined,ArrowUpOutlined, ArrowDownOutlined, EnvironmentOutlined,DollarOutlined, CalendarOutlined, SettingOutlined,ClockCircleOutlined, CarOutlined, ClearOutlined,} from '@ant-design/icons';
import { DiaDiem, LichTrinhItem, NganSach } from '@/models/dulich';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

// Helpers
const loaiColor: Record<string, string> = { Biển: 'blue', Núi: 'green', 'Thành phố': 'orange' };

const vnd = (n: number) =>
  n.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const fmtVnd = {
  formatter: (v?: string | number) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
  parser: (v?: string) => Number(v?.replace(/\./g, '') || 0),
};

// Thời gian di chuyển ước tính giữa hai điểm (phút) //
const tgDiChuyen = (a?: DiaDiem, b?: DiaDiem): number => {
  if (!a || !b || a.Id === b.Id) return 0;
  return a.Loai !== b.Loai ? 120 : 60;
};

// Dữ liệu mẫu 
const DATA_MAU: DiaDiem[] = [
  {
    Id: 1, Ten: 'Đà Nẵng', Loai: 'Thành phố', Rating: 5,
    HinhAnh: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b',
    MoTa: 'Thành phố biển hiện đại với cầu Rồng nổi tiếng.',
    ThoiGianThamQuan: 8,
    Gia: 500_000, ChiPhiAnUong: 300_000, ChiPhiLuuTru: 800_000, ChiPhiDiChuyen: 1_500_000,
  },
  {
    Id: 2, Ten: 'Sa Pa', Loai: 'Núi', Rating: 4,
    HinhAnh: 'https://images.unsplash.com/photo-1665905905591-fb66b0496481?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8c2FwYSUyMHZpZXRuYW18ZW58MHx8MHx8fDA%3D',
    MoTa: 'Thị trấn núi mờ sương với ruộng bậc thang tuyệt đẹp.',
    ThoiGianThamQuan: 6,
    Gia: 200_000, ChiPhiAnUong: 200_000, ChiPhiLuuTru: 600_000, ChiPhiDiChuyen: 500_000,
  },
  {
    Id: 3, Ten: 'Hà Nội', Loai: 'Thành phố', Rating: 4,
    HinhAnh: 'https://plus.unsplash.com/premium_photo-1691960159290-6f4ace6e6c4c?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    MoTa: 'Thủ đô nghìn năm văn hiến với phố cổ và hồ Hoàn Kiếm.',
    ThoiGianThamQuan: 10,
    Gia: 140_000, ChiPhiAnUong: 250_000, ChiPhiLuuTru: 700_000, ChiPhiDiChuyen: 300_000,
  },
  {
    Id: 4, Ten: 'Phú Quốc', Loai: 'Biển', Rating: 5,
    HinhAnh: 'https://images.unsplash.com/photo-1732243395944-cb3ff9311091?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cGh1JTIwcXVvY3xlbnwwfHwwfHx8MA%3D%3D',
    MoTa: 'Đảo ngọc với bãi biển cát trắng và nước trong vắt.',
    ThoiGianThamQuan: 12,
    Gia: 300_000, ChiPhiAnUong: 400_000, ChiPhiLuuTru: 1_200_000, ChiPhiDiChuyen: 2_000_000,
  },
];

//BarChart nội bộ
const BarChart: React.FC<{ data: { label: string; value: number; color: string }[] }> = ({ data }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  const fmt = (v: number) =>
    v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : `${v}`;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 150, padding: '0 4px' }}>
      {data.map(d => (
        <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <Text style={{ fontSize: 10, textAlign: 'center' }}>{fmt(d.value)}</Text>
          <div style={{
            width: '100%', height: `${(d.value / max) * 95}px`, background: d.color,
            borderRadius: '4px 4px 0 0', minHeight: 4, transition: 'height 0.4s',
          }} />
          <Text style={{ fontSize: 10, textAlign: 'center', lineHeight: '1.2' }}>{d.label}</Text>
        </div>
      ))}
    </div>
  );
};

// DonutChart nội bộ 
const DonutChart: React.FC<{ segments: { label: string; value: number; color: string }[] }> = ({ segments }) => {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let cum = 0;
  const size = 130; const r = 50; const cx = 65; const cy = 65;
  const coord = (pct: number) => {
    const a = (pct * 360 - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <svg width={size} height={size}>
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const s = coord(cum); const e = coord(cum + pct);
          const path = `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${pct > 0.5 ? 1 : 0} 1 ${e.x} ${e.y} Z`;
          cum += pct;
          return <path key={i} d={path} fill={seg.color} stroke="#fff" strokeWidth={2} />;
        })}
        <circle cx={cx} cy={cy} r={30} fill="#fff" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {segments.map(seg => (
          <div key={seg.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: seg.color, flexShrink: 0 }} />
            <div>
              <Text style={{ fontSize: 12 }}>{seg.label}</Text><br />
              <Text type="secondary" style={{ fontSize: 11 }}>
                {vnd(seg.value)} — {((seg.value / total) * 100).toFixed(1)}%
              </Text>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Page = () => {
  const [list, setList] = useState<DiaDiem[]>(DATA_MAU);
  const [lich, setLich] = useState<LichTrinhItem[]>([]);
  const [budget, setBudget] = useState<NganSach>({
    AnUong: 3_000_000, DiChuyen: 5_000_000, LuuTru: 6_000_000,
  });
  const [filterLoai, setFilterLoai] = useState<string>();
  const [sortBy, setSortBy] = useState<string>();
  const [ngay, setNgay] = useState<number>(1);
  const [adminModal, setAdminModal] = useState(false);
  const [editItem, setEditItem] = useState<DiaDiem | null>(null);
  const [form] = Form.useForm();

  // Tổng chi phí = vé + ăn uống + lưu trú + di chuyển 
  const tongChiDiem = (d?: DiaDiem) =>
    d ? d.Gia + d.ChiPhiAnUong + d.ChiPhiLuuTru + d.ChiPhiDiChuyen : 0;

  const tongChi = useMemo(() =>
    lich.reduce((s, l) => s + tongChiDiem(list.find(x => x.Id === l.DiaDiemId)), 0),
    [lich, list]);

  const tongBudget = budget.AnUong + budget.DiChuyen + budget.LuuTru;

  const chiPhanBo = useMemo(() => ({
    ve:       lich.reduce((s, l) => s + (list.find(x => x.Id === l.DiaDiemId)?.Gia || 0), 0),
    anUong:   lich.reduce((s, l) => s + (list.find(x => x.Id === l.DiaDiemId)?.ChiPhiAnUong || 0), 0),
    luuTru:   lich.reduce((s, l) => s + (list.find(x => x.Id === l.DiaDiemId)?.ChiPhiLuuTru || 0), 0),
    diChuyen: lich.reduce((s, l) => s + (list.find(x => x.Id === l.DiaDiemId)?.ChiPhiDiChuyen || 0), 0),
  }), [lich, list]);

  const tongThoiGian = useMemo(() =>
    lich.reduce((s, l) => s + (list.find(x => x.Id === l.DiaDiemId)?.ThoiGianThamQuan || 0), 0),
    [lich, list]);

  const filtered = useMemo(() => {
    const result = filterLoai ? list.filter(x => x.Loai === filterLoai) : [...list];
    if (sortBy === 'gia_asc') result.sort((a, b) => tongChiDiem(a) - tongChiDiem(b));
    if (sortBy === 'gia_desc') result.sort((a, b) => tongChiDiem(b) - tongChiDiem(a));
    if (sortBy === 'rating') result.sort((a, b) => b.Rating - a.Rating);
    return result;
  }, [list, filterLoai, sortBy]);

  const ngayMax = lich.reduce((m, l) => Math.max(m, l.Ngay), 0);
  const lichTheoNgay = useMemo(() => {
    const map: Record<number, LichTrinhItem[]> = {};
    lich.forEach(l => { if (!map[l.Ngay]) map[l.Ngay] = []; map[l.Ngay].push(l); });
    return map;
  }, [lich]);

  const themLich = (id: number) => {
    setLich(prev => [...prev, { Id: Date.now(), DiaDiemId: id, Ngay: ngay, ThuTu: prev.filter(x => x.Ngay === ngay).length + 1 }]);
    message.success('Đã thêm vào lịch trình!');
  };
  const xoaLich = (id: number) => { setLich(prev => prev.filter(x => x.Id !== id)); message.info('Đã xóa.'); };
  const diChuyenLich = (id: number, huong: 'up' | 'down') => {
    setLich(prev => {
      const idx = prev.findIndex(x => x.Id === id);
      if (idx < 0) return prev;
      const arr = [...prev];
      const si = huong === 'up' ? idx - 1 : idx + 1;
      if (si < 0 || si >= arr.length) return arr;
      [arr[idx], arr[si]] = [arr[si], arr[idx]];
      return arr;
    });
  };

  const moModal = (item?: DiaDiem) => {
    setEditItem(item || null);
    form.setFieldsValue(item || {
      Ten: '', Loai: 'Biển', Gia: 200000, Rating: 3,
      HinhAnh: '', MoTa: '', ThoiGianThamQuan: 4,
      ChiPhiAnUong: 300000, ChiPhiLuuTru: 500000, ChiPhiDiChuyen: 500000,
    });
    setAdminModal(true);
  };
  const luuDiaDiem = () => {
    form.validateFields().then(values => {
      if (editItem) {
        setList(prev => prev.map(x => x.Id === editItem.Id ? { ...x, ...values } : x));
        message.success('Đã cập nhật!');
      } else {
        setList(prev => [...prev, { ...values, Id: Date.now() }]);
        message.success('Đã thêm điểm đến mới!');
      }
      setAdminModal(false);
    });
  };
  const xoaDiaDiem = (id: number) => {
    setList(prev => prev.filter(x => x.Id !== id));
    setLich(prev => prev.filter(x => x.DiaDiemId !== id));
    message.warning('Đã xóa điểm đến.');
  };

  // Thống kê admin — số liệu mô phỏng theo tháng
  const thongKeThang = useMemo(() => {
    const thang = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];
    return thang.map((t, i) => {
      const sl = Math.round(Math.abs(Math.sin(i + 1.5)) * 18 + 8);
      return { Thang: t, SoLuong: sl, DoanhThu: sl * 3_800_000 };
    });
  }, []);
  const tongDoanhThu = thongKeThang.reduce((s, t) => s + t.DoanhThu, 0);
  const tongLuotLich = thongKeThang.reduce((s, t) => s + t.SoLuong, 0);

  const doanhThuHangMuc = useMemo(() => ({
    ve:       list.reduce((s, d) => s + d.Gia, 0),
    anUong:   list.reduce((s, d) => s + d.ChiPhiAnUong, 0),
    luuTru:   list.reduce((s, d) => s + d.ChiPhiLuuTru, 0),
    diChuyen: list.reduce((s, d) => s + d.ChiPhiDiChuyen, 0),
  }), [list]);

  const diaDiemPhoBien = useMemo(() => {
    const count: Record<number, number> = {};
    lich.forEach(l => { count[l.DiaDiemId] = (count[l.DiaDiemId] || 0) + 1; });
    return list.map(d => ({ ...d, SoLuot: count[d.Id] || 0 })).sort((a, b) => b.SoLuot - a.SoLuot);
  }, [lich, list]);

  return (
    <div style={{ padding: '16px', maxWidth: 1200, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 16 }}>
        <EnvironmentOutlined /> Lập Kế Hoạch Du Lịch
      </Title>

      <Tabs defaultActiveKey="1">
        {/*  TAB 1: KHÁM PHÁ  */}
        <TabPane tab={<span><EnvironmentOutlined /> Khám phá</span>} key="1">
          <Card>
            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={8}>
                <Select placeholder="Lọc theo loại" style={{ width: '100%' }} onChange={setFilterLoai} allowClear value={filterLoai}>
                  <Option value="Biển"> Biển</Option>
                  <Option value="Núi"> Núi</Option>
                  <Option value="Thành phố"> Thành phố</Option>
                </Select>
              </Col>
              <Col xs={24} sm={8}>
                <Select placeholder="Sắp xếp theo" style={{ width: '100%' }} onChange={setSortBy} allowClear value={sortBy}>
                  <Option value="gia_asc">Tổng chi phí tăng dần</Option>
                  <Option value="gia_desc">Tổng chi phí giảm dần</Option>
                  <Option value="rating">Đánh giá cao nhất</Option>
                </Select>
              </Col>
              <Col xs={24} sm={8}>
                <Space>
                  <Text>Thêm vào ngày:</Text>
                  <InputNumber min={1} value={ngay} onChange={v => setNgay(v || 1)} style={{ width: 70 }} />
                </Space>
              </Col>
            </Row>
            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
              <Col xs={24}>
                <Button icon={<ClearOutlined />} onClick={() => { setFilterLoai(undefined); setSortBy(undefined); }} style={{ width: '100%' }}>
                  Xóa bộ lọc
                </Button>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              {filtered.map(d => (
                <Col xs={24} sm={12} md={8} lg={6} key={d.Id}>
                  <Card
                    hoverable
                    cover={<img src={d.HinhAnh} alt={d.Ten} style={{ height: 160, objectFit: 'cover' }} />}
                    actions={[
                      <Tooltip title={`Thêm vào ngày ${ngay}`} key="add">
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => themLich(d.Id)} size="small">
                          Thêm ngày {ngay}
                        </Button>
                      </Tooltip>,
                    ]}
                    bodyStyle={{ padding: '12px' }}
                  >
                    <Space direction="vertical" size={4} style={{ width: '100%' }}>
                      <Space>
                        <Text strong>{d.Ten}</Text>
                        <Tag color={loaiColor[d.Loai]}>{d.Loai}</Tag>
                      </Space>
                      <Text type="secondary" style={{ fontSize: 12 }}>{d.MoTa}</Text>
                      <Rate disabled defaultValue={d.Rating} style={{ fontSize: 12 }} />
                      <Divider style={{ margin: '4px 0' }} />
                      {d.Gia > 0 && <Text style={{ fontSize: 12 }}> Vé/Tour: <strong>{vnd(d.Gia)}</strong></Text>}
                      <Text style={{ fontSize: 12 }}> Ăn uống/ngày: {vnd(d.ChiPhiAnUong)}</Text>
                      <Text style={{ fontSize: 12 }}> Lưu trú/đêm: {vnd(d.ChiPhiLuuTru)}</Text>
                      <Text style={{ fontSize: 12 }}> Di chuyển: {vnd(d.ChiPhiDiChuyen)}</Text>
                      <Divider style={{ margin: '4px 0' }} />
                      <Text type="danger" strong> Tổng: {vnd(tongChiDiem(d))}</Text>
                      <Text type="secondary" style={{ fontSize: 11 }}> {d.ThoiGianThamQuan}h tham quan</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </TabPane>

        {/* TAB 2: LỊCH TRÌNH */}
        <TabPane tab={<span><CalendarOutlined /> Lịch trình</span>} key="2">
          <Card
            title="Lịch trình du lịch"
            extra={
              <Space>
                <Text>Thêm vào ngày:</Text>
                <InputNumber min={1} value={ngay} onChange={v => setNgay(v || 1)} style={{ width: 70 }} />
              </Space>
            }
          >
            {lich.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                Chưa có điểm đến nào. Hãy thêm từ tab Khám phá!
              </div>
            ) : (
              Array.from({ length: ngayMax }, (_, i) => i + 1).map(day => {
                const items = lichTheoNgay[day] || [];
                const tongNgay = items.reduce((s, l) => s + tongChiDiem(list.find(x => x.Id === l.DiaDiemId)), 0);
                return (
                  <div key={day} style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Title level={5} style={{ margin: 0 }}> Ngày {day}</Title>
                      <Text type="secondary">Chi phí ngày {day}: <Text type="danger" strong>{vnd(tongNgay)}</Text></Text>
                    </div>
                    {items.map((l, idx) => {
                      const d = list.find(x => x.Id === l.DiaDiemId);
                      const prev = idx > 0 ? list.find(x => x.Id === items[idx - 1].DiaDiemId) : undefined;
                      const tgDC = tgDiChuyen(prev, d);
                      const chiPhiItem = tongChiDiem(d);
                      return (
                        <div key={l.Id}>
                          {idx > 0 && tgDC > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px', color: '#aaa' }}>
                              <CarOutlined />
                              <Text type="secondary" style={{ fontSize: 12 }}>Di chuyển ước tính: ~{tgDC} phút</Text>
                            </div>
                          )}
                          <Card
                            size="small"
                            style={{ marginBottom: 6, borderLeft: '3px solid #1890ff' }}
                            extra={
                              <Space>
                                <Button size="small" icon={<ArrowUpOutlined />} onClick={() => diChuyenLich(l.Id, 'up')} disabled={idx === 0} />
                                <Button size="small" icon={<ArrowDownOutlined />} onClick={() => diChuyenLich(l.Id, 'down')} disabled={idx === items.length - 1} />
                                <Popconfirm title="Xóa khỏi lịch trình?" onConfirm={() => xoaLich(l.Id)}>
                                  <Button size="small" danger icon={<DeleteOutlined />} />
                                </Popconfirm>
                              </Space>
                            }
                          >
                            <Row gutter={8} align="middle">
                              <Col xs={24} sm={10}>
                                <Space wrap>
                                  <Tag color={loaiColor[d?.Loai || 'Biển']}>{d?.Loai}</Tag>
                                  <Text strong>{d?.Ten}</Text>
                                  <Text type="secondary"><ClockCircleOutlined /> {d?.ThoiGianThamQuan}h</Text>
                                </Space>
                              </Col>
                              <Col xs={24} sm={14}>
                                <Space size={4} wrap style={{ fontSize: 11 }}>
                                  {(d?.Gia || 0) > 0 && <Text> {vnd(d!.Gia)}</Text>}
                                  <Text> {vnd(d?.ChiPhiAnUong || 0)}</Text>
                                  <Text> {vnd(d?.ChiPhiLuuTru || 0)}</Text>
                                  <Text> {vnd(d?.ChiPhiDiChuyen || 0)}</Text>
                                  <Text type="danger" strong>= {vnd(chiPhiItem)}</Text>
                                </Space>
                              </Col>
                            </Row>
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}

            {lich.length > 0 && (
              <Card size="small" style={{ background: '#f0f5ff', marginTop: 8 }}>
                <Row gutter={[16, 8]}>
                  <Col xs={12} sm={6}><Statistic title="Số điểm đến" value={lich.length} /></Col>
                  <Col xs={12} sm={6}><Statistic title="Tổng thời gian" value={tongThoiGian} suffix="giờ" /></Col>
                  <Col xs={12} sm={6}><Statistic title="Số ngày" value={ngayMax} suffix="ngày" /></Col>
                  <Col xs={12} sm={6}>
                    <Statistic
                      title="Tổng chi phí"
                      value={tongChi}
                      formatter={v => vnd(Number(v))}
                      valueStyle={{ color: tongChi > tongBudget ? '#cf1322' : '#3f8600', fontSize: 15 }}
                    />
                  </Col>
                </Row>
                <Divider style={{ margin: '8px 0' }} />
                <Row gutter={[8, 4]}>
                  <Col xs={12} sm={6}><Text style={{ fontSize: 12 }}> Vé/Tour: <strong>{vnd(chiPhanBo.ve)}</strong></Text></Col>
                  <Col xs={12} sm={6}><Text style={{ fontSize: 12 }}> Ăn uống: <strong>{vnd(chiPhanBo.anUong)}</strong></Text></Col>
                  <Col xs={12} sm={6}><Text style={{ fontSize: 12 }}> Lưu trú: <strong>{vnd(chiPhanBo.luuTru)}</strong></Text></Col>
                  <Col xs={12} sm={6}><Text style={{ fontSize: 12 }}> Di chuyển: <strong>{vnd(chiPhanBo.diChuyen)}</strong></Text></Col>
                </Row>
              </Card>
            )}
          </Card>
        </TabPane>

        {/* TAB 3: NGÂN SÁCH  */}
        <TabPane tab={<span><DollarOutlined /> Ngân sách</span>} key="3">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card title="Thiết lập ngân sách">
                {([
                  { key: 'AnUong' as const, label: ' Ăn uống' },
                  { key: 'DiChuyen' as const, label: ' Di chuyển' },
                  { key: 'LuuTru' as const, label: ' Lưu trú' },
                ]).map(({ key, label }) => (
                  <Row key={key} gutter={8} align="middle" style={{ marginBottom: 14 }}>
                    <Col span={8}><Text>{label}:</Text></Col>
                    <Col span={16}>
                      <InputNumber
                        style={{ width: '100%' }} min={0} step={500_000}
                        value={budget[key]}
                        onChange={v => setBudget(prev => ({ ...prev, [key]: v || 0 }))}
                        {...fmtVnd} addonAfter="₫"
                      />
                    </Col>
                  </Row>
                ))}
                <Divider style={{ margin: '8px 0' }} />
                <Statistic title="Tổng ngân sách" value={tongBudget} formatter={v => vnd(Number(v))} />
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card title="Tình trạng chi tiêu">
                <Row gutter={[8, 16]} style={{ marginBottom: 16 }}>
                  <Col span={8}>
                    <Statistic
                      title="Đã chi" value={tongChi} formatter={v => vnd(Number(v))}
                      valueStyle={{ color: tongChi > tongBudget ? '#cf1322' : '#3f8600', fontSize: 13 }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic title="Còn lại" value={Math.max(tongBudget - tongChi, 0)} formatter={v => vnd(Number(v))} valueStyle={{ fontSize: 13 }} />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Vượt NS" value={Math.max(tongChi - tongBudget, 0)} formatter={v => vnd(Number(v))}
                      valueStyle={{ color: '#cf1322', fontSize: 13 }}
                    />
                  </Col>
                </Row>

                <Progress
                  percent={Math.min((tongChi / (tongBudget || 1)) * 100, 100)}
                  status={tongChi > tongBudget ? 'exception' : tongChi / tongBudget > 0.8 ? 'active' : 'normal'}
                  format={p => `${p?.toFixed(1)}%`}
                />

                {tongChi > tongBudget && (
                  <Alert type="error" showIcon style={{ marginTop: 12 }}
                    message={`⚠️ Vượt ngân sách ${vnd(tongChi - tongBudget)}!`}
                    description="Hãy bỏ bớt điểm đến hoặc tăng ngân sách."
                  />
                )}
                {tongChi > 0 && tongChi <= tongBudget && tongChi / tongBudget > 0.8 && (
                  <Alert type="warning" showIcon style={{ marginTop: 12 }} message="⚠️ Đã dùng hơn 80% ngân sách!" />
                )}

                {tongChi > 0 && (
                  <>
                    <Divider style={{ margin: '12px 0' }} />
                    <Text strong style={{ fontSize: 13 }}>Chi tiết theo hạng mục:</Text>
                    {[
                      { label: ' Ăn uống', thucTe: chiPhanBo.anUong, ns: budget.AnUong },
                      { label: ' Lưu trú',  thucTe: chiPhanBo.luuTru,   ns: budget.LuuTru },
                      { label: ' Di chuyển', thucTe: chiPhanBo.diChuyen, ns: budget.DiChuyen },
                    ].map(item => (
                      <div key={item.label} style={{ marginTop: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text style={{ fontSize: 12 }}>{item.label}</Text>
                          <Text style={{ fontSize: 12 }}>{vnd(item.thucTe)} / {vnd(item.ns)}</Text>
                        </div>
                        <Progress
                          percent={Math.min((item.thucTe / (item.ns || 1)) * 100, 100)}
                          size="small"
                          status={item.thucTe > item.ns ? 'exception' : 'normal'}
                          showInfo={false}
                        />
                      </div>
                    ))}
                  </>
                )}
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card title="Phân bổ chi phí từ lịch trình">
                {tongChi > 0 ? (
                  <DonutChart segments={[
                    { label: ' Vé/Tour', value: chiPhanBo.ve, color: '#722ed1' },
                    { label: ' Ăn uống', value: chiPhanBo.anUong, color: '#52c41a' },
                    { label: ' Lưu trú', value: chiPhanBo.luuTru, color: '#fa8c16' },
                    { label: ' Di chuyển', value: chiPhanBo.diChuyen, color: '#1890ff' },
                  ].filter(s => s.value > 0)} />
                ) : (
                  <Text type="secondary">Thêm điểm đến vào lịch trình để xem phân bổ.</Text>
                )}
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card title="So sánh ngân sách vs thực tế">
                <BarChart data={[
                  { label: 'Ăn uống NS', value: budget.AnUong, color: '#b7eb8f' },
                  { label: 'Ăn uống TT', value: chiPhanBo.anUong, color: '#52c41a' },
                  { label: 'Di chuyển NS', value: budget.DiChuyen, color: '#91d5ff' },
                  { label: 'Di chuyển TT', value: chiPhanBo.diChuyen, color: '#1890ff' },
                  { label: 'Lưu trú NS', value: budget.LuuTru, color: '#ffd591' },
                  { label: 'Lưu trú TT', value: chiPhanBo.luuTru, color: '#fa8c16' },
                ]} />
                <Text type="secondary" style={{ fontSize: 11 }}>NS = Ngân sách đặt ra · TT = Thực tế từ lịch trình</Text>
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/*  TAB 4: ADMIN */}
        <TabPane tab={<span><SettingOutlined /> Quản trị</span>} key="4">
          <Row gutter={[16, 16]}>
            {/* KPI */}
            <Col span={24}>
              <Row gutter={[16, 16]}>
                <Col xs={12} sm={6}>
                  <Card><Statistic title="Tổng điểm đến" value={list.length} suffix="nơi" /></Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card><Statistic title="Lượt lịch trình (năm)" value={tongLuotLich} suffix="lượt" /></Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card>
                    <Statistic title="Doanh thu ước tính" value={tongDoanhThu} formatter={v => vnd(Number(v))} valueStyle={{ fontSize: 13 }} />
                  </Card>
                </Col>
                <Col xs={12} sm={6}>
                  <Card>
                    <Statistic title="TB doanh thu/lượt" value={Math.round(tongDoanhThu / (tongLuotLich || 1))} formatter={v => vnd(Number(v))} valueStyle={{ fontSize: 13 }} />
                  </Card>
                </Col>
              </Row>
            </Col>

            {/* Quản lý điểm đến */}
            <Col span={24}>
              <Card
                title="Quản lý điểm đến"
                extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => moModal()}>Thêm điểm đến</Button>}
              >
                <Table
                  dataSource={list} rowKey="Id" scroll={{ x: 900 }} pagination={{ pageSize: 5 }}
                  columns={[
                    {
                      title: 'Tên', dataIndex: 'Ten', fixed: 'left', width: 160,
                      render: (text, row) => (
                        <Space>
                          <img src={row.HinhAnh} style={{ width: 36, height: 26, objectFit: 'cover', borderRadius: 3 }} />
                          <Text strong style={{ fontSize: 13 }}>{text}</Text>
                        </Space>
                      ),
                    },
                    { title: 'Loại', dataIndex: 'Loai', width: 90, render: v => <Tag color={loaiColor[v]}>{v}</Tag> },
                    { title: 'Vé/Tour', dataIndex: 'Gia', width: 120, render: v => vnd(v) },
                    { title: 'Ăn uống/ngày', dataIndex: 'ChiPhiAnUong', width: 130, render: v => vnd(v) },
                    { title: 'Lưu trú/đêm', dataIndex: 'ChiPhiLuuTru', width: 130, render: v => vnd(v) },
                    { title: 'Di chuyển', dataIndex: 'ChiPhiDiChuyen', width: 130, render: v => vnd(v) },
                    {
                      title: 'Tổng chi phí', key: 'tong', width: 150,
                      render: (_, row) => <Text type="danger" strong>{vnd(tongChiDiem(row))}</Text>,
                    },
                    { title: 'Rating', dataIndex: 'Rating', width: 130, render: v => <Rate disabled defaultValue={v} style={{ fontSize: 11 }} /> },
                    {
                      title: 'Thao tác', fixed: 'right', width: 130,
                      render: (_, row) => (
                        <Space>
                          <Button icon={<EditOutlined />} size="small" onClick={() => moModal(row)}>Sửa</Button>
                          <Popconfirm title="Xóa điểm đến này?" onConfirm={() => xoaDiaDiem(row.Id)}>
                            <Button icon={<DeleteOutlined />} size="small" danger>Xóa</Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                />
              </Card>
            </Col>

            {/* Lượt theo tháng */}
            <Col xs={24} md={12}>
              <Card title=" Số lượt lịch trình theo tháng">
                <BarChart data={thongKeThang.map(t => ({ label: t.Thang, value: t.SoLuong, color: '#1890ff' }))} />
              </Card>
            </Col>

            {/* Doanh thu theo tháng */}
            <Col xs={24} md={12}>
              <Card title=" Doanh thu theo tháng">
                <BarChart data={thongKeThang.map(t => ({ label: t.Thang, value: t.DoanhThu, color: '#52c41a' }))} />
              </Card>
            </Col>

            {/* Doanh thu theo hạng mục */}
            <Col xs={24} md={12}>
              <Card title=" Doanh thu theo hạng mục">
                <DonutChart segments={[
                  { label: ' Vé/Tour', value: doanhThuHangMuc.ve, color: '#722ed1' },
                  { label: ' Ăn uống', value: doanhThuHangMuc.anUong, color: '#52c41a' },
                  { label: ' Lưu trú', value: doanhThuHangMuc.luuTru, color: '#fa8c16' },
                  { label: ' Di chuyển', value: doanhThuHangMuc.diChuyen, color: '#1890ff' },
                ].filter(s => s.value > 0)} />
              </Card>
            </Col>

            {/* Điểm đến phổ biến */}
            <Col xs={24} md={12}>
              <Card title=" Điểm đến phổ biến">
                <Table
                  dataSource={diaDiemPhoBien} rowKey="Id" size="small" pagination={false}
                  columns={[
                    { title: 'Điểm đến', dataIndex: 'Ten', render: (v, r) => <Space><Tag color={loaiColor[r.Loai]}>{r.Loai}</Tag>{v}</Space> },
                    { title: 'Lượt chọn', dataIndex: 'SoLuot', render: v => <Badge count={v} style={{ background: v > 0 ? '#52c41a' : '#d9d9d9' }} showZero /> },
                    {
                      title: 'Doanh thu',
                      render: (_, r: any) => {
                        const tong = tongChiDiem(r) * r.SoLuot;
                        return <Text type={tong > 0 ? 'danger' : 'secondary'}>{vnd(tong)}</Text>;
                      },
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      {/*  MODAL THÊM/SỬA */}
      <Modal
        title={editItem ? 'Sửa điểm đến' : 'Thêm điểm đến mới'}
        visible={adminModal} onOk={luuDiaDiem} onCancel={() => setAdminModal(false)}
        okText="Lưu" cancelText="Hủy" width={640}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="Ten" label="Tên điểm đến" rules={[{ required: true, message: 'Nhập tên!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="Loai" label="Loại" rules={[{ required: true }]}>
                <Select>
                  <Option value="Biển"> Biển</Option>
                  <Option value="Núi"> Núi</Option>
                  <Option value="Thành phố"> Thành phố</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="MoTa" label="Mô tả"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="HinhAnh" label="URL hình ảnh"><Input placeholder="https://..." /></Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="Gia" label="Giá vé / Tour (₫)" tooltip="0 nếu miễn phí">
                <InputNumber min={0} step={50_000} style={{ width: '100%' }} {...fmtVnd} addonAfter="₫" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ThoiGianThamQuan" label="Thời gian tham quan" tooltip="Số giờ tham quan tại đây">
                <InputNumber min={0} style={{ width: '100%' }} addonAfter="giờ" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="ChiPhiAnUong" label="Ăn uống / ngày (₫)" tooltip="Chi phí ăn uống trung bình mỗi ngày">
                <InputNumber min={0} step={50_000} style={{ width: '100%' }} {...fmtVnd} addonAfter="₫" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ChiPhiLuuTru" label="Lưu trú / đêm (₫)" tooltip="Chi phí khách sạn trung bình mỗi đêm">
                <InputNumber min={0} step={100_000} style={{ width: '100%' }} {...fmtVnd} addonAfter="₫" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ChiPhiDiChuyen" label="Di chuyển tới nơi (₫)" tooltip="Chi phí phương tiện đến điểm đến">
                <InputNumber min={0} step={100_000} style={{ width: '100%' }} {...fmtVnd} addonAfter="₫" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="Rating" label="Rating"><Rate /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Page;