import React, { useState, useMemo } from 'react';
import {Table,Card,Button,Input,Modal,Select,message,Tag,Row,Col,Tabs,Form,Switch,Tooltip,Popconfirm,Typography,Statistic,Space,Descriptions,Timeline,} from 'antd';
import {PlusOutlined,EditOutlined,DeleteOutlined,EyeOutlined,CheckOutlined,CloseOutlined,TeamOutlined,SwapOutlined,} from '@ant-design/icons';
import { CLB, DonDangKy, TrangThaiList, TrangThai } from '@/models/clb';

const { TextArea } = Input;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

// =================== HELPERS ===================
const trangThaiColor = (t: TrangThai) =>
  t === 'Approved' ? 'green' : t === 'Rejected' ? 'red' : 'orange';

const CLBAvatar: React.FC<{ url?: string }> = ({ url }) => {
  const [error, setError] = useState(false);
  if (!url || error) {
    return (
      <div
        style={{
          width: 48, height: 48, borderRadius: 6,
          background: '#f0f0f0',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20,
        }}
      >
        <TeamOutlined />
      </div>
    );
  }
  return (
    <img
      src={url}
      alt="avatar"
      style={{ width: 48, height: 48, borderRadius: 6, objectFit: 'cover', display: 'block' }}
      onError={() => setError(true)}
    />
  );
};


// =================== RICH TEXT EDITOR ===================
const RichTextEditor: React.FC<{ value?: string; onChange?: (v: string) => void }> = ({
  value,
  onChange,
}) => {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const savedRange = React.useRef<Range | null>(null);

  // Sync value từ ngoài vào khi form setFieldsValue
  React.useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  // Lưu vị trí con trỏ/vùng chọn hiện tại
  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRange.current = sel.getRangeAt(0).cloneRange();
    }
  };

  // Khôi phục vị trí con trỏ rồi mới execCommand
  const restoreSelection = () => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const exec = (command: string, val?: string) => {
    restoreSelection();
    document.execCommand(command, false, val ?? undefined);
    if (onChange && editorRef.current) onChange(editorRef.current.innerHTML);
    // Cập nhật lại range sau format
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) savedRange.current = sel.getRangeAt(0).cloneRange();
  };

  const handleInput = () => {
    if (onChange && editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const btn: React.CSSProperties = {
    background: 'none', border: '1px solid #d9d9d9', borderRadius: 4,
    cursor: 'pointer', padding: '2px 8px', fontSize: 13, lineHeight: '22px',
  };

  return (
    <div style={{ border: '1px solid #d9d9d9', borderRadius: 4 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '6px 8px', borderBottom: '1px solid #d9d9d9', background: '#fafafa' }}>

        <select
          style={{ ...btn, padding: '2px 4px' }}
          defaultValue=""
          onMouseDown={saveSelection}
          onChange={e => { exec('fontName', e.target.value); e.target.value = ''; }}
        >
          <option value="" disabled>Font</option>
          {['Arial', 'Times New Roman', 'Courier New'].map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>

        <select
          style={{ ...btn, padding: '2px 4px' }}
          defaultValue=""
          onMouseDown={saveSelection}
          onChange={e => { exec('fontSize', e.target.value); e.target.value = ''; }}
        >
          <option value="" disabled>Cỡ chữ</option>
          {[['1','8px'],['2','10px'],['3','12px'],['4','14px'],['5','18px'],['6','24px'],['7','36px']].map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        <button style={{ ...btn, fontWeight: 'bold' }}
          onMouseDown={e => { e.preventDefault(); saveSelection(); exec('bold'); }}>
          <b>B</b>
        </button>
        <button style={{ ...btn, fontStyle: 'italic' }}
          onMouseDown={e => { e.preventDefault(); saveSelection(); exec('italic'); }}>
          <i>I</i>
        </button>
        <button style={{ ...btn, textDecoration: 'underline' }}
          onMouseDown={e => { e.preventDefault(); saveSelection(); exec('underline'); }}>
          <u>U</u>
        </button>

        <Tooltip title="Màu chữ">
          <label style={{ ...btn, display: 'inline-flex', alignItems: 'center', gap: 2, cursor: 'pointer' }}>
            <b>A</b>
            <input
              type="color"
              style={{ width: 16, height: 16, border: 'none', padding: 0, cursor: 'pointer' }}
              onMouseDown={saveSelection}
              onInput={e => exec('foreColor', (e.target as HTMLInputElement).value)}
            />
          </label>
        </Tooltip>

        <Tooltip title="Màu nền chữ">
          <label style={{ ...btn, display: 'inline-flex', alignItems: 'center', gap: 2, cursor: 'pointer' }}>
            <span style={{ textDecoration: 'underline', textDecorationColor: '#faad14' }}>A</span>
            <input
              type="color"
              style={{ width: 16, height: 16, border: 'none', padding: 0, cursor: 'pointer' }}
              onMouseDown={saveSelection}
              onInput={e => exec('hiliteColor', (e.target as HTMLInputElement).value)}
            />
          </label>
        </Tooltip>

        <button style={btn}
          onMouseDown={e => { e.preventDefault(); saveSelection(); exec('removeFormat'); }}
          title="Xóa định dạng">
          Tx
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onBlur={saveSelection}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        style={{ minHeight: 160, padding: '8px 12px', outline: 'none', fontSize: 14, lineHeight: 1.6 }}
      />
    </div>
  );
};

const Page = () => {
  // ---- State CLB ----
  const [clbList, setClbList] = useState<CLB[]>([]);
  const [clbModal, setClbModal] = useState(false);
  const [editingCLB, setEditingCLB] = useState<CLB | null>(null);
  const [clbSearch, setClbSearch] = useState('');
  const [memberCLB, setMemberCLB] = useState<CLB | null>(null); // xem thành viên
  const [clbForm] = Form.useForm();

  // ---- State Đơn ----
  const [donList, setDonList] = useState<DonDangKy[]>([]);
  const [donModal, setDonModal] = useState(false);
  const [editingDon, setEditingDon] = useState<DonDangKy | null>(null);
  const [detailDon, setDetailDon] = useState<DonDangKy | null>(null);
  const [selectedRows, setSelectedRows] = useState<DonDangKy[]>([]);
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectGhiChu, setRejectGhiChu] = useState('');
  const [donForm] = Form.useForm();
  const [donSearch, setDonSearch] = useState('');
  const [filterTrangThai, setFilterTrangThai] = useState<TrangThai | ''>('');

  // ---- State đổi CLB thành viên ----
  const [changeClbModal, setChangeClbModal] = useState(false);
  const [changingMembers, setChangingMembers] = useState<DonDangKy[]>([]);
  const [targetCLBId, setTargetCLBId] = useState<number | null>(null);

  // =================== CLB CRUD ===================
  const openAddCLB = () => {
    setEditingCLB(null);
    clbForm.resetFields();
    clbForm.setFieldsValue({ HoatDong: true });
    setClbModal(true);
  };

  const openEditCLB = (clb: CLB) => {
    setEditingCLB(clb);
    clbForm.setFieldsValue(clb);
    setClbModal(true);
  };

  const saveCLB = () => {
    clbForm.validateFields().then(values => {
      if (editingCLB) {
        setClbList(clbList.map(c => (c.Id === editingCLB.Id ? { ...c, ...values } : c)));
        message.success('Cập nhật CLB thành công');
      } else {
        const newCLB: CLB = {
          Id: Date.now(),
          NgayThanhLap: new Date().toISOString().slice(0, 10),
          ...values,
        };
        setClbList([...clbList, newCLB]);
        message.success('Thêm CLB thành công');
      }
      setClbModal(false);
    });
  };

  const deleteCLB = (id: number) => {
    setClbList(clbList.filter(c => c.Id !== id));
    message.success('Đã xóa CLB');
  };

  const filteredCLB = useMemo(
    () =>
      clbList.filter(
        c =>
          c.Ten.toLowerCase().includes(clbSearch.toLowerCase()) ||
          c.ChuNhiem.toLowerCase().includes(clbSearch.toLowerCase()),
      ),
    [clbList, clbSearch],
  );

  // =================== ĐƠN CRUD ===================
  const openAddDon = () => {
    setEditingDon(null);
    donForm.resetFields();
    setDonModal(true);
  };

  const openEditDon = (don: DonDangKy) => {
    setEditingDon(don);
    donForm.setFieldsValue(don);
    setDonModal(true);
  };

  const saveDon = () => {
    donForm.validateFields().then(values => {
      if (editingDon) {
        setDonList(donList.map(d => (d.Id === editingDon.Id ? { ...d, ...values } : d)));
        message.success('Cập nhật đơn thành công');
      } else {
        const newDon: DonDangKy = {
          Id: Date.now(),
          TrangThai: 'Pending',
          LichSu: [],
          GhiChu: '',
          ...values,
        };
        setDonList([...donList, newDon]);
        message.success('Thêm đơn thành công');
      }
      setDonModal(false);
    });
  };

  const deleteDon = (id: number) => {
    setDonList(donList.filter(d => d.Id !== id));
    message.success('Đã xóa đơn');
  };

  // ---- Duyệt / Từ chối ----


  const applyStatus = (status: 'Approved' | 'Rejected', ghiChu: string) => {
    const now = new Date().toLocaleString('vi-VN');
    const newList = donList.map(d => {
      if (selectedRows.find(x => x.Id === d.Id)) {
        return {
          ...d,
          TrangThai: status,
          GhiChu: ghiChu || d.GhiChu,
          LichSu: [
            ...d.LichSu,
            `Admin đã ${status === 'Approved' ? 'Approved' : 'Rejected'} vào lúc ${now}${ghiChu ? ` với lý do: ${ghiChu}` : ''}`,
          ],
        };
      }
      return d;
    });
    setDonList(newList);
    setSelectedRows([]);
    setRejectModal(false);
    message.success(`Đã ${status === 'Approved' ? 'duyệt' : 'từ chối'} ${selectedRows.length} đơn`);
  };
    const handleApprove = () => {
    if (!selectedRows.length) { message.warning('Chưa chọn đơn nào'); return; }
    applyStatus('Approved', '');
  };

  const openRejectModal = () => {
    if (!selectedRows.length) { message.warning('Chưa chọn đơn nào'); return; }
    setRejectGhiChu('');
    setRejectModal(true);
  };

  const filteredDon = useMemo(
    () =>
      donList.filter(d => {
        const matchSearch =
          d.HoTen.toLowerCase().includes(donSearch.toLowerCase()) ||
          d.Email.toLowerCase().includes(donSearch.toLowerCase());
        const matchStatus = filterTrangThai ? d.TrangThai === filterTrangThai : true;
        return matchSearch && matchStatus;
      }),
    [donList, donSearch, filterTrangThai],
  );

  // =================== THÀNH VIÊN (Approved) ===================
  const approvedMembers = (clbId: number) =>
    donList.filter(d => d.CLBId === clbId && d.TrangThai === 'Approved');

  const openChangeClb = (members: DonDangKy[]) => {
    setChangingMembers(members);
    setTargetCLBId(null);
    setChangeClbModal(true);
  };

  const confirmChangeClb = () => {
    if (!targetCLBId) { message.warning('Chưa chọn CLB đích'); return; }
    const now = new Date().toLocaleString('vi-VN');
    const ids = changingMembers.map(m => m.Id);
    setDonList(donList.map(d =>
      ids.includes(d.Id)
        ? {
            ...d,
            CLBId: targetCLBId,
            LichSu: [...d.LichSu, `Chuyển CLB vào lúc ${now}`],
          }
        : d,
    ));
    setChangeClbModal(false);
    message.success(`Đã chuyển ${changingMembers.length} thành viên sang CLB mới`);
  };

  // =================== BÁO CÁO ===================
  const stats = useMemo(() => {
    const pending = donList.filter(d => d.TrangThai === 'Pending').length;
    const approved = donList.filter(d => d.TrangThai === 'Approved').length;
    const rejected = donList.filter(d => d.TrangThai === 'Rejected').length;
    return { pending, approved, rejected, total: donList.length };
  }, [donList]);

  // =================== COLUMNS ===================
  const clbColumns = [
    {
      title: 'Ảnh',
      dataIndex: 'AnhDaiDien',
      render: (url: string) => <CLBAvatar url={url} />,
      width: 70,
    },
    { title: 'Tên CLB', dataIndex: 'Ten', sorter: (a: CLB, b: CLB) => a.Ten.localeCompare(b.Ten) },
    { title: 'Chủ nhiệm', dataIndex: 'ChuNhiem', sorter: (a: CLB, b: CLB) => a.ChuNhiem.localeCompare(b.ChuNhiem) },
    { title: 'Ngày thành lập', dataIndex: 'NgayThanhLap', sorter: (a: CLB, b: CLB) => a.NgayThanhLap.localeCompare(b.NgayThanhLap) },
    {
      title: 'Mô tả',
      dataIndex: 'MoTa',
      render: (html: string) => <div dangerouslySetInnerHTML={{ __html: html }} style={{ maxWidth: 200, overflow: 'hidden', maxHeight: 40 }} />,
    },
    {
      title: 'Hoạt động',
      dataIndex: 'HoatDong',
      render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? 'Có' : 'Không'}</Tag>,
      filters: [
        { text: 'Có', value: true },
        { text: 'Không', value: false },
      ],
      onFilter: (value: string | number | boolean, record: CLB) => record.HoatDong === value,
    },
    {
      title: 'Thao tác',
      render: (_: any, record: CLB) => (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button icon={<EditOutlined />} size="small" onClick={() => openEditCLB(record)} />
          </Tooltip>
          <Tooltip title="Xem thành viên">
            <Button icon={<TeamOutlined />} size="small" onClick={() => setMemberCLB(record)} />
          </Tooltip>
          <Popconfirm title="Xóa CLB này?" onConfirm={() => deleteCLB(record.Id)}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const donColumns = [
    { title: 'Họ tên', dataIndex: 'HoTen', sorter: (a: DonDangKy, b: DonDangKy) => a.HoTen.localeCompare(b.HoTen) },
    { title: 'Email', dataIndex: 'Email' },
    { title: 'SĐT', dataIndex: 'SDT' },
    { title: 'Giới tính', dataIndex: 'GioiTinh' },
    { title: 'Địa chỉ', dataIndex: 'DiaChi' },
    { title: 'Sở thích', dataIndex: 'SoThich' },
    {
      title: 'Câu lạc bộ',
      render: (_: any, r: DonDangKy) => clbList.find(c => c.Id === r.CLBId)?.Ten ?? '—',
    },
    { title: 'Lý do đăng ký', dataIndex: 'LyDo' },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (t: TrangThai) => <Tag color={trangThaiColor(t)}>{t}</Tag>,
      filters: TrangThaiList.map(t => ({ text: t, value: t })),
      onFilter: (value: string | number | boolean, record: DonDangKy) => record.TrangThai === value,
    },
    { title: 'Ghi chú', dataIndex: 'GhiChu' },
    {
      title: 'Thao tác',
      render: (_: any, record: DonDangKy) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button icon={<EyeOutlined />} size="small" onClick={() => setDetailDon(record)} />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button icon={<EditOutlined />} size="small" onClick={() => openEditDon(record)} />
          </Tooltip>
          <Tooltip title="Duyệt">
            <Button
              icon={<CheckOutlined />}
              size="small"
              style={{ color: 'green', borderColor: 'green' }}
              onClick={() => {
                setSelectedRows([record]);
                setTimeout(() => applyStatus('Approved', ''), 0);
              }}
            />
          </Tooltip>
          <Tooltip title="Từ chối">
            <Button
              icon={<CloseOutlined />}
              size="small"
              danger
              onClick={() => {
                setSelectedRows([record]);
                openRejectModal();
              }}
            />
          </Tooltip>
          <Popconfirm title="Xóa đơn này?" onConfirm={() => deleteDon(record.Id)}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Thành viên trong CLB (chỉ Approved)
  const memberColumns = [
    { title: 'Họ tên', dataIndex: 'HoTen' },
    { title: 'Email', dataIndex: 'Email' },
    { title: 'SĐT', dataIndex: 'SDT' },
    {
      title: 'Thao tác',
      render: (_: any, record: DonDangKy) => (
        <Button
          icon={<SwapOutlined />}
          size="small"
          onClick={() => openChangeClb([record])}
        >
          Đổi CLB
        </Button>
      ),
    },
  ];

  // =================== RENDER ===================
  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý Câu lạc bộ</Title>

      <Tabs defaultActiveKey="1">
        {/* ===== TAB 1: CLB ===== */}
        <TabPane tab="Danh sách CLB" key="1">
          <Card>
            <Row gutter={12} style={{ marginBottom: 16 }}>
              <Col>
                <Button type="primary" icon={<PlusOutlined />} onClick={openAddCLB}>
                  Thêm CLB
                </Button>
              </Col>
              <Col flex="auto">
                <Input.Search
                  placeholder="Tìm kiếm tên CLB, chủ nhiệm..."
                  value={clbSearch}
                  onChange={e => setClbSearch(e.target.value)}
                  allowClear
                />
              </Col>
            </Row>

            <Table
              columns={clbColumns}
              dataSource={filteredCLB}
              rowKey="Id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>

        {/* ===== TAB 2: ĐƠN ĐĂNG KÝ ===== */}
        <TabPane tab="Quản lý đơn đăng ký" key="2">
          <Card>
            <Row gutter={12} style={{ marginBottom: 16 }} align="middle">
              <Col>
                <Button type="primary" icon={<PlusOutlined />} onClick={openAddDon}>
                  Thêm đơn
                </Button>
              </Col>
              <Col>
                <Button
                  icon={<CheckOutlined />}
                  style={{ color: 'green', borderColor: 'green' }}
                  onClick={handleApprove}
                  disabled={!selectedRows.length}
                >
                  Duyệt {selectedRows.length > 0 ? `${selectedRows.length} đơn đã chọn` : ''}
                </Button>
              </Col>
              <Col>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  onClick={openRejectModal}
                  disabled={!selectedRows.length}
                >
                  Không duyệt {selectedRows.length > 0 ? `${selectedRows.length} đơn đã duyệt` : ''}
                </Button>
              </Col>
              <Col flex="auto">
                <Input.Search
                  placeholder="Tìm theo tên, email..."
                  value={donSearch}
                  onChange={e => setDonSearch(e.target.value)}
                  allowClear
                />
              </Col>
              <Col>
                <Select
                  placeholder="Lọc trạng thái"
                  allowClear
                  style={{ width: 160 }}
                  onChange={v => setFilterTrangThai(v ?? '')}
                >
                  {TrangThaiList.map(t => (
                    <Select.Option key={t} value={t}>
                      {t}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
            </Row>

            <Table
              rowSelection={{
                selectedRowKeys: selectedRows.map(r => r.Id),
                onChange: (_, rows) => setSelectedRows(rows),
              }}
              columns={donColumns}
              dataSource={filteredDon}
              rowKey="Id"
              scroll={{ x: 1400 }}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </TabPane>

        {/* ===== TAB 3: THÀNH VIÊN ===== */}
        <TabPane tab="Thành viên CLB" key="3">
          <Card>
            <Select
              placeholder="Chọn câu lạc bộ"
              style={{ width: 300, marginBottom: 16 }}
              onChange={id => setMemberCLB(clbList.find(c => c.Id === id) ?? null)}
            >
              {clbList.map(c => (
                <Select.Option key={c.Id} value={c.Id}>
                  {c.Ten}
                </Select.Option>
              ))}
            </Select>

            {memberCLB && (
              <>
                <Title level={5}>
                  Thành viên CLB: {memberCLB.Ten} ({approvedMembers(memberCLB.Id).length} người)
                </Title>
                <Table
                  rowSelection={{
                    onChange: (_, rows) => setChangingMembers(rows as DonDangKy[]),
                  }}
                  columns={memberColumns}
                  dataSource={approvedMembers(memberCLB.Id)}
                  rowKey="Id"
                  pagination={{ pageSize: 10 }}
                  footer={() =>
                    changingMembers.length > 0 ? (
                      <Button
                        icon={<SwapOutlined />}
                        onClick={() => openChangeClb(changingMembers)}
                      >
                        Đổi CLB cho {changingMembers.length} thành viên đã chọn
                      </Button>
                    ) : null
                  }
                />
              </>
            )}
          </Card>
        </TabPane>

        {/* ===== TAB 4: BÁO CÁO ===== */}
        <TabPane tab="Báo cáo & Thống kê" key="4">
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic title="Số CLB" value={clbList.length} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Đơn Pending" value={stats.pending} valueStyle={{ color: 'orange' }} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Đơn Approved" value={stats.approved} valueStyle={{ color: 'green' }} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Đơn Rejected" value={stats.rejected} valueStyle={{ color: 'red' }} />
              </Card>
            </Col>
          </Row>

          <Card title="Số đơn đăng ký theo từng CLB">
            {clbList.length === 0 ? (
              <Text type="secondary">Chưa có dữ liệu</Text>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, padding: '16px 0', minWidth: clbList.length * 160 }}>
                  {clbList.map(c => {
                    const p = donList.filter(d => d.CLBId === c.Id && d.TrangThai === 'Pending').length;
                    const a = donList.filter(d => d.CLBId === c.Id && d.TrangThai === 'Approved').length;
                    const r = donList.filter(d => d.CLBId === c.Id && d.TrangThai === 'Rejected').length;
                    const maxVal = Math.max(p, a, r, 1);
                    const maxHeight = 160;
                    const bars = [
                      { label: 'Pending', value: p, color: '#faad14' },
                      { label: 'Approved', value: a, color: '#52c41a' },
                      { label: 'Rejected', value: r, color: '#ff4d4f' },
                    ];
                    return (
                      <div key={c.Id} style={{ flex: 1, minWidth: 120, textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, height: maxHeight }}>
                          {bars.map(b => (
                            <Tooltip key={b.label} title={`${b.label}: ${b.value}`}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <span style={{ fontSize: 11, marginBottom: 2 }}>{b.value}</span>
                                <div
                                  style={{
                                    width: 28,
                                    height: Math.max((b.value / maxVal) * maxHeight, b.value > 0 ? 4 : 0),
                                    background: b.color,
                                    borderRadius: '3px 3px 0 0',
                                    transition: 'height 0.3s',
                                  }}
                                />
                              </div>
                            </Tooltip>
                          ))}
                        </div>
                        <div style={{ fontSize: 12, marginTop: 6, borderTop: '1px solid #f0f0f0', paddingTop: 4, wordBreak: 'break-word' }}>
                          {c.Ten}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Legend */}
                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                  {[
                    { label: 'Pending', color: '#faad14' },
                    { label: 'Approved', color: '#52c41a' },
                    { label: 'Rejected', color: '#ff4d4f' },
                  ].map(l => (
                    <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                      <span style={{ width: 12, height: 12, background: l.color, borderRadius: 2, display: 'inline-block' }} />
                      {l.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </TabPane>
      </Tabs>

      {/* ===== MODAL: THÊM/SỬA CLB ===== */}
      <Modal
        title={editingCLB ? 'Chỉnh sửa CLB' : 'Thêm CLB mới'}
        visible={clbModal}
        onOk={saveCLB}
        onCancel={() => setClbModal(false)}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={clbForm} layout="vertical">
          <Form.Item name="Ten" label="Tên CLB" rules={[{ required: true, message: 'Nhập tên CLB' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="ChuNhiem" label="Chủ nhiệm (nhập text)" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="NgayThanhLap" label="Ngày thành lập">
            <Input type="date" />
          </Form.Item>
          <Form.Item name="MoTa" label="Mô tả (HTML)">
            <RichTextEditor />
          </Form.Item>
          <Form.Item name="AnhDaiDien" label="URL ảnh đại diện">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="HoatDong" label="Hoạt động" valuePropName="checked">
            <Switch checkedChildren="Có" unCheckedChildren="Không" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ===== MODAL: THÊM/SỬA ĐƠN ===== */}
      <Modal
        title={editingDon ? 'Chỉnh sửa đơn' : 'Thêm đơn đăng ký'}
        visible={donModal}
        onOk={saveDon}
        onCancel={() => setDonModal(false)}
        okText="Lưu"
        cancelText="Hủy"
        width={680}
      >
        <Form form={donForm} layout="vertical">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="HoTen" label="Họ tên" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="Email" label="Email" rules={[{ required: true, type: 'email' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="SDT" label="SĐT" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="GioiTinh" label="Giới tính" rules={[{ required: true }]}>
                <Select>
                  <Select.Option value="Nam">Nam</Select.Option>
                  <Select.Option value="Nữ">Nữ</Select.Option>
                  <Select.Option value="Khác">Khác</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="DiaChi" label="Địa chỉ">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="SoThich" label="Sở thích">
                <Input />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="CLBId" label="Câu lạc bộ" rules={[{ required: true }]}>
                <Select placeholder="Chọn CLB">
                  {clbList.map(c => (
                    <Select.Option key={c.Id} value={c.Id}>
                      {c.Ten}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="LyDo" label="Lý do đăng ký">
                <TextArea rows={2} />
              </Form.Item>
            </Col>
            {editingDon && (
              <Col span={24}>
                <Form.Item name="TrangThai" label="Trạng thái">
                  <Select>
                    {TrangThaiList.map(t => (
                      <Select.Option key={t} value={t}>
                        {t}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            )}
          </Row>
        </Form>
      </Modal>

      {/* ===== MODAL: TỪ CHỐI (nhập lý do) ===== */}
      <Modal
        title={`Từ chối ${selectedRows.length} đơn`}
        visible={rejectModal}
        onOk={() => {
          if (!rejectGhiChu.trim()) {
            message.error('Vui lòng nhập lý do từ chối');
            return;
          }
          applyStatus('Rejected', rejectGhiChu);
        }}
        onCancel={() => setRejectModal(false)}
        okText="Xác nhận từ chối"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
      >
        <p>Nhập lý do từ chối (bắt buộc):</p>
        <TextArea
          rows={3}
          value={rejectGhiChu}
          onChange={e => setRejectGhiChu(e.target.value)}
          placeholder="Lý do từ chối..."
        />
      </Modal>

      {/* ===== MODAL: CHI TIẾT ĐƠN ===== */}
      <Modal
        title="Chi tiết đơn đăng ký"
        visible={!!detailDon}
        onCancel={() => setDetailDon(null)}
        footer={null}
        width={600}
      >
        {detailDon && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Họ tên">{detailDon.HoTen}</Descriptions.Item>
              <Descriptions.Item label="Email">{detailDon.Email}</Descriptions.Item>
              <Descriptions.Item label="SĐT">{detailDon.SDT}</Descriptions.Item>
              <Descriptions.Item label="Giới tính">{detailDon.GioiTinh}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ">{detailDon.DiaChi}</Descriptions.Item>
              <Descriptions.Item label="Sở thích">{detailDon.SoThich}</Descriptions.Item>
              <Descriptions.Item label="CLB">
                {clbList.find(c => c.Id === detailDon.CLBId)?.Ten ?? '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Lý do">{detailDon.LyDo}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={trangThaiColor(detailDon.TrangThai)}>{detailDon.TrangThai}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ghi chú">{detailDon.GhiChu}</Descriptions.Item>
            </Descriptions>

            <Title level={5} style={{ marginTop: 16 }}>Lịch sử thao tác</Title>
            {detailDon.LichSu.length ? (
              <Timeline>
                {detailDon.LichSu.map((log, i) => (
                  <Timeline.Item key={i}>{log}</Timeline.Item>
                ))}
              </Timeline>
            ) : (
              <Text type="secondary">Chưa có lịch sử</Text>
            )}
          </>
        )}
      </Modal>

      {/* ===== MODAL: ĐỔI CLB THÀNH VIÊN ===== */}
      <Modal
        title={`Đổi CLB cho ${changingMembers.length} thành viên`}
        visible={changeClbModal}
        onOk={confirmChangeClb}
        onCancel={() => setChangeClbModal(false)}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <p>Chọn CLB muốn chuyển đến:</p>
        <Select
          style={{ width: '100%' }}
          placeholder="Chọn CLB đích"
          onChange={v => setTargetCLBId(v)}
        >
          {clbList.map(c => (
            <Select.Option key={c.Id} value={c.Id}>
              {c.Ten}
            </Select.Option>
          ))}
        </Select>
      </Modal>
    </div>
  );
};

export default Page;