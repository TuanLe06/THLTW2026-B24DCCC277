import React, { useState } from 'react';
import { Card, InputNumber, Button, message, Typography } from 'antd';
import { TaoSoNgauNhien } from '@/models/randomnumber';

const { Title, Text } = Typography;

const Bai1 = () => {
  const [SoBiMat, setSoBiMat] = useState<number>(TaoSoNgauNhien());
  const [SoNhap, setSoNhap] = useState<number | null>(null);
  const [SoLanDoan, setSoLanDoan] = useState<number>(0);
  const [KetThuc, setKetThuc] = useState<boolean>(false);

  const XuLyDoan = () => {
    if (SoNhap === null) {
      message.warning('Vui Lòng Nhập Số!');
      return;
    }

    const LanMoi = SoLanDoan + 1;
    setSoLanDoan(LanMoi);

    if (SoNhap < SoBiMat) {
      message.info('Bạn đoán quá thấp!');
    } else if (SoNhap > SoBiMat) {
      message.info('Bạn đoán quá cao!');
    } else {
      message.success('Chúc mừng! Bạn đã đoán đúng!');
      setKetThuc(true);
      return;
    }

    if (LanMoi >= 10) {
      message.error(`Bạn đã hết lượt ! Số đúng là ${SoBiMat}`);
      setKetThuc(true);
    }
  };

  const ChoiLai = () => {
    setSoBiMat(TaoSoNgauNhien());
    setSoLanDoan(0);
    setKetThuc(false);
    setSoNhap(null);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 60 }}>
      <Card
        style={{ width: 400, borderRadius: 16 }}
        title={<Title level={4}> Con số gì đây là ra con mấy  (1 - 100)</Title>}
      >
        <Text>Số lần đoán còn lại: {SoLanDoan}/10</Text>

        <InputNumber
          min={1}
          max={100}
          value={SoNhap ?? undefined}
          onChange={(value) => setSoNhap(value)}
          disabled={KetThuc}
          style={{ width: '100%', marginTop: 16 }}
        />

        <Button
          type="primary"
          block
          style={{ marginTop: 16 }}
          onClick={XuLyDoan}
          disabled={KetThuc}
        >
          Đoán
        </Button>

        <Button
          block
          style={{ marginTop: 10 }}
          onClick={ChoiLai}
        >
          Chơi lại
        </Button>
      </Card>
    </div>
  );
};

export default Bai1;