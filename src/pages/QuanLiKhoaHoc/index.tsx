import React, { useRef, useEffect, useState } from 'react';
import { Table, Card, Button, Input, Select, Modal, InputNumber, message } from 'antd';
import { KhoaHoc, TrangThaiList, GiangVienList } from '@/models/khoahoc';

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

const FONTS = ['Mặc định', 'Arial', 'Times New Roman', 'Courier New'];
const FONT_SIZES = [
  { label: '10px', value: '1' },
  { label: '12px', value: '2' },
  { label: '14px', value: '3' },
  { label: '16px', value: '4' },
  { label: '18px', value: '5' },
  { label: '24px', value: '6' },
  { label: '32px', value: '7' },
];

const tbBtn: React.CSSProperties = {
  width: 26, height: 26,
  border: '1px solid #d9d9d9', borderRadius: 2,
  background: '#fff', cursor: 'pointer', fontSize: 13,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
};

const Sep = () => (
  <span style={{ display: 'inline-block', width: 1, height: 18, background: '#d9d9d9', margin: '0 3px', verticalAlign: 'middle' }} />
);

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternal = useRef(false);

  useEffect(() => {
    if (!editorRef.current || isInternal.current) return;
    if (editorRef.current.innerHTML !== value)
      editorRef.current.innerHTML = value || '';
    isInternal.current = false;
  }, [value]);

  const handleChange = () => {
    isInternal.current = true;
    onChange(editorRef.current?.innerHTML || '');
  };

  const exec = (cmd: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    handleChange();
  };

  const wordCount = () => {
    const text = editorRef.current?.innerText?.trim() || '';
    return text ? text.split(/\s+/).filter(Boolean).length : 0;
  };

  return (
    <div style={{ border: '1px solid #d9d9d9', borderRadius: 2, background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '4px 8px', borderBottom: '1px solid #d9d9d9', background: '#fafafa', flexWrap: 'wrap' }}>
        <button style={tbBtn} title="Hoàn tác" onClick={() => exec('undo')}>↩</button>
        <button style={tbBtn} title="Làm lại" onClick={() => exec('redo')}>↪</button>
        <Sep />
        <select style={{ height: 26, border: '1px solid #d9d9d9', borderRadius: 2, fontSize: 12, cursor: 'pointer' }} defaultValue="Mặc định"
          onChange={e => exec('fontName', e.target.value === 'Mặc định' ? 'inherit' : e.target.value)}>
          {FONTS.map(f => <option key={f}>{f}</option>)}
        </select>
        <select style={{ height: 26, border: '1px solid #d9d9d9', borderRadius: 2, fontSize: 12, cursor: 'pointer' }} defaultValue="3"
          onChange={e => exec('fontSize', e.target.value)}>
          {FONT_SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Sep />
        <button style={tbBtn} title="In đậm" onClick={() => exec('bold')}><b>B</b></button>
        <button style={{ ...tbBtn, fontStyle: 'italic' }} title="In nghiêng" onClick={() => exec('italic')}><i>I</i></button>
        <button style={{ ...tbBtn, textDecoration: 'underline' }} title="Gạch chân" onClick={() => exec('underline')}><u>U</u></button>
        <Sep />
        <label style={{ ...tbBtn, position: 'relative', overflow: 'hidden', cursor: 'pointer' }} title="Màu chữ">
          <span style={{ fontWeight: 'bold', borderBottom: '3px solid red' }}>A</span>
          <input type="color" style={{ position: 'absolute', opacity: 0, inset: 0, cursor: 'pointer' }} onChange={e => exec('foreColor', e.target.value)} />
        </label>
        <label style={{ ...tbBtn, position: 'relative', overflow: 'hidden', cursor: 'pointer' }} title="Màu nền">
          <span style={{ background: 'yellow', padding: '0 2px', fontWeight: 'bold' }}>A</span>
          <input type="color" style={{ position: 'absolute', opacity: 0, inset: 0, cursor: 'pointer' }} onChange={e => exec('hiliteColor', e.target.value)} />
        </label>
        <Sep />
        <button style={tbBtn} title="Xóa định dạng" onClick={() => exec('removeFormat')}>T<sub style={{ fontSize: 9 }}>x</sub></button>
      </div>

      <div ref={editorRef} contentEditable suppressContentEditableWarning onInput={handleChange}
        data-placeholder={placeholder || 'Nhập nội dung...'}
        style={{ minHeight: 180, padding: '8px 12px', outline: 'none', fontSize: 14, lineHeight: 1.6 }} />

      <div style={{ borderTop: '1px solid #f0f0f0', padding: '2px 10px', fontSize: 12, color: '#999', textAlign: 'right' }}>
        {wordCount()} từ
      </div>

      <style>{`[contenteditable]:empty:before { content: attr(data-placeholder); color: #bfbfbf; pointer-events: none; }`}</style>
    </div>
  );
};

const TRANG_THAI_STYLE: Record<string, { color: string; bg: string }> = {
  'Đang mở':     { color: '#0F6E56', bg: '#E1F5EE' },
  'Đã kết thúc': { color: '#5F5E5A', bg: '#F1EFE8' },
  'Tạm dừng':    { color: '#854F0B', bg: '#FAEEDA' },
};

const DEFAULT_FORM: KhoaHoc = { Id: 0, Ten: '', GiangVien: '', SoLuong: 0, MoTa: '', TrangThai: 'Đang mở' };

const INIT_DATA: KhoaHoc[] = [
  { Id: 1, Ten: 'Nhập môn tu tiên - Từ phàm nhân đến Luyện Khí tầng 1', GiangVien: 'Thạch Hạo', SoLuong: 999, TrangThai: 'Đang mở',
    MoTa: '<b>Khóa học dành cho người mới bắt đầu con đường tu tiên.</b> Học viên sẽ được hướng dẫn cách ngồi thiền, cảm nhận linh khí và không bị tẩu hỏa nhập ma trong tuần đầu tiên.' },
  { Id: 2, Ten: 'React từ zero đến vẫn còn bug', GiangVien: 'Frank LinLi', SoLuong: 42, TrangThai: 'Đang mở',
    MoTa: '<b>Khóa học thực chiến React 18.</b> Cam kết sau khóa học bạn sẽ hiểu tại sao <i>useEffect</i> chạy 2 lần và chấp nhận nó như một phần của cuộc sống.' },
  { Id: 3, Ten: 'Kiếm thuật cơ bản - Đừng chém vào đồng môn', GiangVien: 'Triệu Vân', SoLuong: 30, TrangThai: 'Đã kết thúc',
    MoTa: 'Khóa học kiếm thuật <b>dành cho người chưa biết cầm kiếm</b>. Nội dung gồm: cầm kiếm đúng chiều, phân biệt lưỡi kiếm và chuôi kiếm, và lý do không nên múa kiếm trong nhà.' },
  { Id: 4, Ten: 'Quản lý thời gian cho người hay nói "để mai làm"', GiangVien: 'Lý Liễu', SoLuong: 0, TrangThai: 'Tạm dừng',
    MoTa: 'Khóa học giúp bạn <b>ngừng trì hoãn</b>... bắt đầu từ tuần sau. Bao gồm các kỹ thuật: Pomodoro, time-blocking, và cách giải thích với sếp tại sao deadline lại là "khái niệm tương đối".' },
  { Id: 5, Ten: 'Đan dược học nâng cao - Tại sao lò lại nổ', GiangVien: 'Lý Thiên Đế', SoLuong: 7, TrangThai: 'Đang mở',
    MoTa: '<b>Khóa học chuyên sâu về đan dược.</b> Phân tích 47 trường hợp lò đan bị nổ trong lịch sử tu tiên giới, nguyên nhân và cách <i>chạy kịp trước khi nổ</i>. Bảo hiểm thân thể không được hoàn trả.' },
  { Id: 6, Ten: 'TypeScript nâng cao - Làm bạn với compiler', GiangVien: 'Hiori', SoLuong: 55, TrangThai: 'Đã kết thúc',
    MoTa: 'Học cách viết type an toàn đến mức <b>compiler phải nể phục</b>. Nội dung: Generic, Conditional Types, Mapped Types và cách giải thích với đồng nghiệp tại sao bạn mất 3 tiếng để type một cái hàm.' },
  { Id: 7, Ten: 'Nghịch thiên mà tu đạo', GiangVien: 'Vương Lâm', SoLuong: 1, TrangThai: 'Đang mở',
    MoTa: 'Khóa học <b>công pháp nghịch thiên</b>: cách chống lại thiên đạo, dùng đạo tâm chứng đạo, nhân quả luân hồi, tu luyện ý cảnh.' },
  { Id: 8, Ten: 'Nấu ăn sinh tồn - Khi chỉ còn mì tôm và sự tuyệt vọng', GiangVien: 'Phùng Thanh Độ', SoLuong: 200, TrangThai: 'Đang mở',
    MoTa: '<b>Khóa học ẩm thực thực chiến</b> dành cho sinh viên cuối tháng. Bao gồm: 15 cách biến tấu mì tôm, cách nấu cơm bằng ấm đun nước, và nghệ thuật gọi đồ ăn mà không bị lộ với bố mẹ.' },
  { Id: 9, Ten: 'Tâm lý học đàm phán - Xin tăng lương không bị đuổi việc', GiangVien: 'Trần Cung', SoLuong: 88, TrangThai: 'Tạm dừng',
    MoTa: 'Nắm vững <b>nghệ thuật đàm phán</b>: cách đặt vấn đề tăng lương, đọc ngôn ngữ cơ thể của sếp, và nhận biết thời điểm nên im lặng rút lui có trật tự. <i>Tỉ lệ thành công 60% - cao hơn mức bình thường là tự xin nghỉ.</i>' },
  { Id: 10, Ten: 'Pháp trận nhập môn - Vẽ bùa không bị cháy nhà', GiangVien: 'Từ Dương', SoLuong: 13, TrangThai: 'Đang mở',
    MoTa: '<b>Khóa học pháp trận cơ bản</b> cho người mới. Nội dung: vẽ linh phù đúng tỉ lệ, chọn mực phù hợp (máu hoặc chu sa đều được), và quan trọng nhất - cách thoát khỏi pháp trận khi vẽ nhầm.' },
];

const Page = () => {
  const [list, setList] = useState<KhoaHoc[]>(INIT_DATA);
  const [search, setSearch] = useState('');
  const [filterGV, setFilterGV] = useState<string>();
  const [filterTT, setFilterTT] = useState<string>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KhoaHoc | null>(null);
  const [form, setForm] = useState<KhoaHoc>(DEFAULT_FORM);

  const filtered = list
    .filter(x => x.Ten.toLowerCase().includes(search.toLowerCase()))
    .filter(x => !filterGV || x.GiangVien === filterGV)
    .filter(x => !filterTT || x.TrangThai === filterTT);

  const openAdd = () => {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEdit = (k: KhoaHoc) => {
    setEditing(k);
    setForm({ ...k });
    setModalOpen(true);
  };

  const save = () => {
    if (!form.Ten.trim()) return message.error('Tên khóa học không được để trống');
    if (form.Ten.length > 100) return message.error('Tên không được quá 100 ký tự');
    if (!form.GiangVien) return message.error('Vui lòng chọn giảng viên');
    if (form.SoLuong < 0) return message.error('Số lượng không được âm');
    if (list.some(x => x.Ten === form.Ten && x.Id !== form.Id)) return message.error('Tên khóa học đã tồn tại');

    if (editing) {
      setList(list.map(x => x.Id === form.Id ? form : x));
      message.success('Cập nhật thành công');
    } else {
      setList([...list, { ...form, Id: Date.now() }]);
      message.success('Thêm khóa học thành công');
    }
    setModalOpen(false);
  };

  const remove = (k: KhoaHoc) => {
    if (k.SoLuong > 0) return message.error('Không thể xóa khóa học đã có học viên');
    Modal.confirm({
      title: 'Xác nhận xóa?',
      content: `Bạn có chắc muốn xóa khóa học "${k.Ten}"?`,
      okText: 'Xóa',
      okButtonProps: { danger: true },
      cancelText: 'Hủy',
      onOk: () => {
        setList(list.filter(x => x.Id !== k.Id));
        message.success('Đã xóa khóa học');
      },
    });
  };

  const columns = [
    { title: 'ID', dataIndex: 'Id', width: 60, align: 'center' as const },
    { title: 'Tên khóa học', dataIndex: 'Ten', width: 220, ellipsis: true },
    { title: 'Giảng viên', dataIndex: 'GiangVien', width: 140, ellipsis: true },
    { title: 'Số lượng', dataIndex: 'SoLuong', width: 100, align: 'center' as const, sorter: (a: KhoaHoc, b: KhoaHoc) => a.SoLuong - b.SoLuong },
    {
      title: 'Mô tả',
      dataIndex: 'MoTa',
      ellipsis: true,
      render: (html: string) => (
        <span dangerouslySetInnerHTML={{ __html: html }}
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden', lineHeight: '1.5' }} />
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      width: 120,
      align: 'center' as const,
      render: (tt: string) => {
        const s = TRANG_THAI_STYLE[tt] || { color: '#333', bg: '#eee' };
        return <span style={{ background: s.bg, color: s.color, padding: '2px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>{tt}</span>;
      },
    },
    {
      title: 'Hành động',
      width: 110,
      align: 'center' as const,
      render: (_: any, r: KhoaHoc) => (
        <>
          <Button size="small" onClick={() => openEdit(r)}>Sửa</Button>
          <Button size="small" danger onClick={() => remove(r)} style={{ marginLeft: 8 }}>Xóa</Button>
        </>
      ),
    },
  ];

  const field = (label: string, required: boolean, children: React.ReactNode) => (
    <div>
      <div style={{ marginBottom: 4, fontSize: 13 }}>
        {required && <span style={{ color: 'red' }}>* </span>}{label}
      </div>
      {children}
    </div>
  );

  return (
    <>
      <Card title="Quản lý khóa học">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <Input placeholder="Tìm theo tên khóa học" style={{ width: 250 }} onChange={e => setSearch(e.target.value)} />
          <Select placeholder="Lọc theo giảng viên" style={{ width: 180 }} onChange={setFilterGV} allowClear>
            {GiangVienList.map(g => <Select.Option key={g}>{g}</Select.Option>)}
          </Select>
          <Select placeholder="Lọc theo trạng thái" style={{ width: 180 }} onChange={setFilterTT} allowClear>
            {TrangThaiList.map(t => <Select.Option key={t}>{t}</Select.Option>)}
          </Select>
          <Button type="primary" onClick={openAdd}>+ Thêm khóa học</Button>
        </div>
        <Table columns={columns} dataSource={filtered} rowKey="Id" scroll={{ x: 900 }} tableLayout="fixed" />
      </Card>

      <Modal visible={modalOpen} title={editing ? 'Chỉnh sửa khóa học' : 'Thêm khóa học'}
        onCancel={() => setModalOpen(false)} onOk={save} okText="Lưu" cancelText="Hủy" width={680}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          {field('Tên khóa học', true,
            <Input placeholder="Nhập tên khóa học (tối đa 100 ký tự)" maxLength={100} showCount
              value={form.Ten} onChange={e => setForm({ ...form, Ten: e.target.value })} />
          )}
          {field('Giảng viên', true,
            <Select placeholder="Chọn giảng viên" style={{ width: '100%' }} value={form.GiangVien || undefined}
              onChange={v => setForm({ ...form, GiangVien: v })}>
              {GiangVienList.map(g => <Select.Option key={g}>{g}</Select.Option>)}
            </Select>
          )}
          {field('Số lượng học viên', false,
            <InputNumber placeholder="Nhập số lượng" style={{ width: '100%' }} min={0}
              value={form.SoLuong} onChange={v => setForm({ ...form, SoLuong: v ?? 0 })} />
          )}
          {field('Nội dung chi tiết', true,
            <RichTextEditor value={form.MoTa} onChange={v => setForm({ ...form, MoTa: v })} placeholder="Nhập mô tả khóa học..." />
          )}
          {field('Trạng thái', false,
            <Select style={{ width: '100%' }} value={form.TrangThai} onChange={v => setForm({ ...form, TrangThai: v })}>
              {TrangThaiList.map(t => <Select.Option key={t}>{t}</Select.Option>)}
            </Select>
          )}
        </div>
      </Modal>
    </>
  );
};

export default Page;