import { useEffect, useState } from 'react';
import { Row, Col, Card, Input, Button, Modal, Table, InputNumber } from 'antd';

interface MonHoc {
  Id: number;
  TenMon: string;
  MucTieu: number;
}

interface LichHoc {
  Id: number;
  MonId: number;
  NgayHoc: string;
  ThoiLuong: number;
  NoiDung: string;
  GhiChu: string;
}

const Bai2 = () => {
  const [DanhSachMon, SetDanhSachMon] = useState<MonHoc[]>([]);
  const [DanhSachLich, SetDanhSachLich] = useState<LichHoc[]>([]);
  const [MonDangChon, SetMonDangChon] = useState<MonHoc | null>(null);

  const [TenMon, SetTenMon] = useState('');
  const [ModalMo, SetModalMo] = useState(false);

  const [NgayHoc, SetNgayHoc] = useState('');
  const [ThoiLuong, SetThoiLuong] = useState(1);
  const [NoiDung, SetNoiDung] = useState('');
  const [GhiChu, SetGhiChu] = useState('');
  const [LichDangSua, SetLichDangSua] = useState<LichHoc | null>(null);

  // TẢI DỮ LIỆU
  useEffect(() => {
    SetDanhSachMon(JSON.parse(localStorage.getItem('MonHoc') || '[]'));
    SetDanhSachLich(JSON.parse(localStorage.getItem('LichHoc') || '[]'));
  }, []);

  // LƯU DỮ LIỆU
  useEffect(() => {
    localStorage.setItem('MonHoc', JSON.stringify(DanhSachMon));
  }, [DanhSachMon]);

  useEffect(() => {
    localStorage.setItem('LichHoc', JSON.stringify(DanhSachLich));
  }, [DanhSachLich]);

  // THÊM MÔN HỌC
  const ThemMon = () => {
    if (!TenMon) return;

    const MonMoi: MonHoc = {
      Id: Date.now(),
      TenMon,
      MucTieu: 0,
    };

    SetDanhSachMon([...DanhSachMon, MonMoi]);
    SetTenMon('');
  };

  // XÓA MÔN HỌC
  const XoaMon = (Id: number) => {
    SetDanhSachMon(DanhSachMon.filter(m => m.Id !== Id));
    SetDanhSachLich(DanhSachLich.filter(l => l.MonId !== Id));
    if (MonDangChon?.Id === Id) SetMonDangChon(null);
  };

  // LƯU SỬA MÔN
  const LuuSuaMon = () => {
    if (!MonDangChon) return;

    SetDanhSachMon(
      DanhSachMon.map(m => (m.Id === MonDangChon.Id ? MonDangChon : m))
    );
  };

  // LỊCH THEO MÔN
  const LichCuaMon = DanhSachLich.filter(
    l => l.MonId === MonDangChon?.Id
  );

  const TongGio = LichCuaMon.reduce(
    (tong, item) => tong + item.ThoiLuong,
    0
  );

  // THÊM / SỬA LỊCH
  const LuuLich = () => {
    if (!MonDangChon) return;

    if (LichDangSua) {
      SetDanhSachLich(
        DanhSachLich.map(l =>
          l.Id === LichDangSua.Id
            ? { ...l, NgayHoc, ThoiLuong, NoiDung, GhiChu }
            : l
        )
      );
    } else {
      const LichMoi: LichHoc = {
        Id: Date.now(),
        MonId: MonDangChon.Id,
        NgayHoc,
        ThoiLuong,
        NoiDung,
        GhiChu,
      };
      SetDanhSachLich([...DanhSachLich, LichMoi]);
    }

    SetModalMo(false);
    SetNgayHoc('');
    SetThoiLuong(1);
    SetNoiDung('');
    SetGhiChu('');
  };

  const SuaLich = (lich: LichHoc) => {
    SetLichDangSua(lich);
    SetNgayHoc(lich.NgayHoc);
    SetThoiLuong(lich.ThoiLuong);
    SetNoiDung(lich.NoiDung);
    SetGhiChu(lich.GhiChu);
    SetModalMo(true);
  };

  const XoaLich = (Id: number) => {
    SetDanhSachLich(DanhSachLich.filter(l => l.Id !== Id));
  };

  const columns = [
    {   title: 'Ngày học', 
        dataIndex: 'NgayHoc',
        render:(value: string) => {
        if(!value)return'';
        const date=new Date(value);
        return date.toLocaleString('vi-VN');
        },
    },
    {   title: 'Thời lượng (giờ)', 
        dataIndex: 'ThoiLuong' 
    },
    {   title: 'Nội dung', 
        dataIndex: 'NoiDung' 
    },
    {   title: 'Ghi chú', 
        dataIndex: 'GhiChu' 
    },
    {
      title: 'Hành động',
      render: (_: any, record: LichHoc) => (
        <>
          <Button onClick={() => SuaLich(record)}>Sửa</Button>
          <Button danger onClick={() => XoaLich(record.Id)}>
            Xóa
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 30 }}>
      <Row gutter={20}>
        {/* DANH SÁCH MÔN */}
        <Col span={6}>
          <Card title="Danh sách môn học">
            <Input
              placeholder="Nhập tên môn"
              value={TenMon}
              onChange={e => SetTenMon(e.target.value)}
            />
            <Button type="primary" onClick={ThemMon} style={{ marginTop: 10 }}>
              Thêm môn
            </Button>

            {DanhSachMon.map(mon => (
              <div
                key={mon.Id}
                style={{
                  marginTop: 10,
                  padding: 5,
                  cursor: 'pointer',
                  background:
                    MonDangChon?.Id === mon.Id ? '#f0f0f0' : '',
                }}
                onClick={() => SetMonDangChon(mon)}
              >
                {mon.TenMon}
                <Button
                  danger
                  size="small"
                  onClick={() => XoaMon(mon.Id)}
                  style={{ float: 'right' }}
                >
                  Xóa
                </Button>
              </div>
            ))}
          </Card>
        </Col>

        {/* CHI TIẾT MÔN */}
        <Col span={18}>
          {MonDangChon && (
            <Card title="Chi tiết môn học">
              <Input
                value={MonDangChon.TenMon}
                onChange={e =>
                  SetMonDangChon({
                    ...MonDangChon,
                    TenMon: e.target.value,
                  })
                }
              />
              <Button onClick={LuuSuaMon} style={{ marginTop: 10 }}>
                Lưu thay đổi
              </Button>

              <div style={{ marginTop: 20 }}>
                <p>Mục tiêu (giờ):</p>
                <InputNumber
                  value={MonDangChon.MucTieu}
                  onChange={value =>
                    SetMonDangChon({
                      ...MonDangChon,
                      MucTieu: value || 0,
                    })
                  }
                />
              </div>

              <p style={{ marginTop: 10 }}>
                Tổng giờ đã học: {TongGio} giờ
              </p>

              <p>
                Trạng thái:{' '}
                {TongGio >= MonDangChon.MucTieu
                  ? 'Đã hoàn thành '
                  : 'Chưa đạt'}
              </p>

              <Button
                type="primary"
                onClick={() => {
                  SetLichDangSua(null);
                  SetModalMo(true);
                }}
                style={{ marginTop: 20 }}
              >
                Thêm lịch học
              </Button>

              <Table
                dataSource={LichCuaMon}
                columns={columns}
                rowKey="Id"
                style={{ marginTop: 20 }}
              />
            </Card>
          )}
        </Col>
      </Row>

      <Modal
        visible={ModalMo}
        onOk={LuuLich}
        onCancel={() => SetModalMo(false)}
        title="Lịch học"
      >
        <Input
          type="datetime-local"
          value={NgayHoc}
          onChange={e => SetNgayHoc(e.target.value)}
        />
        <InputNumber
          placeholder='nhập giờ học'
          style={{ width: '100%', marginTop: 10 }}
          value={ThoiLuong}
          onChange={value => SetThoiLuong(value || 1)}
        />
        <Input
          placeholder="Nội dung đã học"
          value={NoiDung}
          onChange={e => SetNoiDung(e.target.value)}
          style={{ marginTop: 10 }}
        />
        <Input
          placeholder="Ghi chú"
          value={GhiChu}
          onChange={e => SetGhiChu(e.target.value)}
          style={{ marginTop: 10 }}
        />
      </Modal>
    </div>
  );
};

export default Bai2;