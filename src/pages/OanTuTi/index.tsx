import { useState, useEffect } from "react";
import { Card, Button, Row, Col, Typography, Tag, Statistic } from "antd";

import { LuaChon, LuaChonList, randomMay, tinhKetQua } from "@/models/oantuti";

const { Title } = Typography;

const icons = {
  "Kéo": <span style={{fontSize:70}}>✌️</span>,
  "Búa": <span style={{fontSize:70}}>✊</span>,
  "Bao": <span style={{fontSize:70}}>🖐</span>
};

const OanTuTi = () => {

  const [may, setMay] = useState<LuaChon>("Kéo");
  const [nguoi, setNguoi] = useState<LuaChon>();
  const [ketQua, setKetQua] = useState<string>();
  const [dangQuay, setDangQuay] = useState(true);

  const [thang, setThang] = useState(0);
  const [thua, setThua] = useState(0);
  const [hoa, setHoa] = useState(0);

  // máy quay random
  useEffect(() => {

    if (!dangQuay) return;

    const interval = setInterval(() => {
      setMay(randomMay());
    }, 100);

    return () => clearInterval(interval);

  }, [dangQuay]);

  const chon = (value: LuaChon) => {

    setNguoi(value);

    setTimeout(() => {

      const mayFinal = randomMay();

      setMay(mayFinal);
      setDangQuay(false);

      const kq = tinhKetQua(value, mayFinal);
      setKetQua(kq);

      if (kq === "Thắng") setThang(thang + 1);
      if (kq === "Thua") setThua(thua + 1);
      if (kq === "Hòa") setHoa(hoa + 1);

    }, 200);

  };

  const choiLai = () => {
    setNguoi(undefined);
    setKetQua(undefined);
    setDangQuay(true);
  };

  return (
    <Card title="🎮 Trò chơi Oẳn Tù Tì">

      <Row justify="center" gutter={40} style={{ marginBottom: 20 }}>
        <Col><Statistic title="Thắng" value={thang} /></Col>
        <Col><Statistic title="Thua" value={thua} /></Col>
        <Col><Statistic title="Hòa" value={hoa} /></Col>
      </Row>

      <Row justify="center" gutter={120}>

        <Col style={{ textAlign: "center" }}>
          <Title level={4}>Chúng ta</Title>
          <div style={{ fontSize: 70 }}>
            {nguoi ? icons[nguoi] : "?"}
          </div>
        </Col>

        <Col style={{ textAlign: "center" }}>
          <Title level={4}>Máy</Title>
          <div style={{ fontSize: 70 }}>
            {icons[may]}
          </div>
        </Col>

      </Row>

      {ketQua && (
        <Row justify="center" style={{ marginTop: 20 }}>
          <Tag
            color={
              ketQua === "Thắng"
                ? "green"
                : ketQua === "Thua"
                ? "red"
                : "orange"
            }
            style={{ fontSize: 18 }}
          >
            {ketQua}
          </Tag>
        </Row>
      )}

      <Row justify="center" gutter={10} style={{ marginTop: 30 }}>

       <Button onClick={() => chon("Kéo")}>
        ✌️ Kéo
        </Button>

        <Button onClick={() => chon("Búa")}>
        ✊ Búa
        </Button>

        <Button onClick={() => chon("Bao")}>
        🖐 Bao
        </Button>

      </Row>

      <Row justify="center" style={{ marginTop: 20 }}>
        <Button onClick={choiLai}>Chơi lại</Button>
      </Row>

    </Card>
  );
};

export default OanTuTi;