import React, { useEffect, useMemo, useState } from 'react';
import {
  Tabs,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Card,
  Statistic,
  Row,
  Col,
} from 'antd';
import moment from 'moment';

import { SANPHAM_DATA, Product } from '@/models/sanpham';
import { DONHANG_DATA, Order, OrderProduct } from '@/models/donhang';

const { TabPane } = Tabs;
const { Option } = Select;

export default function Main() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();

  // ================= LOAD LOCAL STORAGE =================
  useEffect(() => {
    setProducts(JSON.parse(localStorage.getItem('products') || 'null') || SANPHAM_DATA);
    setOrders(JSON.parse(localStorage.getItem('orders') || 'null') || DONHANG_DATA);
  }, []);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [products, orders]);

  // ================= DASHBOARD =================
  const totalStockValue = useMemo(
    () => products.reduce((s, p) => s + p.price * p.quantity, 0),
    [products]
  );

  const revenue = useMemo(
    () => orders.filter(o => o.status === 'Hoàn thành').reduce((s, o) => s + o.totalAmount, 0),
    [orders]
  );

  // ================= PRODUCT TABLE =================
  const productColumns = [
    { title: 'STT', render: (_: any, __: any, i: number) => i + 1 },
    { title: 'Tên sản phẩm', dataIndex: 'name', sorter: (a: Product, b: Product) => a.name.localeCompare(b.name) },
    { title: 'Danh mục', dataIndex: 'category' },
    { title: 'Giá', dataIndex: 'price', sorter: (a: Product, b: Product) => a.price - b.price },
    { title: 'Tồn kho', dataIndex: 'quantity', sorter: (a: Product, b: Product) => a.quantity - b.quantity },
    {
      title: 'Trạng thái',
      render: (_: any, r: Product) => {
        if (r.quantity === 0) return <Tag color="red">Hết hàng</Tag>;
        if (r.quantity <= 10) return <Tag color="orange">Sắp hết</Tag>;
        return <Tag color="green">Còn hàng</Tag>;
      },
    },
  ];

  // ================= ORDER TABLE =================
  const orderColumns = [
    { title: 'Mã đơn', dataIndex: 'id' },
    { title: 'Khách hàng', dataIndex: 'customerName' },
    { title: 'Số SP', render: (_: any, r: Order) => r.products.length },
    { title: 'Tổng tiền', dataIndex: 'totalAmount' },
    {
      title: 'Trạng thái',
      render: (_: any, r: Order) => (
        <Select value={r.status} onChange={v => changeStatus(r, v)}>
          {['Chờ xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'].map(s => (
            <Option key={s}>{s}</Option>
          ))}
        </Select>
      ),
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt' },
  ];

  // ================= HANDLE =================
  const changeStatus = (order: Order, status: string) => {
    if (order.status === status) return;

    setProducts(ps =>
      ps.map(p => {
        const item = order.products.find(op => op.productId === p.id);
        if (!item) return p;

        if (status === 'Hoàn thành') return { ...p, quantity: p.quantity - item.quantity };
        if (status === 'Đã hủy') return { ...p, quantity: p.quantity + item.quantity };
        return p;
      })
    );

    setOrders(os => os.map(o => (o.id === order.id ? { ...o, status } : o)));
  };

  const submitOrder = (v: any) => {
    const items: OrderProduct[] = v.products.map((id: number) => {
      const p = products.find(x => x.id === id)!;
      return {
        productId: p.id,
        productName: p.name,
        quantity: v[`qty_${id}`],
        price: p.price,
      };
    });

    const total = items.reduce((s, i) => s + i.quantity * i.price, 0);

    setOrders(o => [
      ...o,
      {
        id: 'DH' + Date.now(),
        customerName: v.customerName,
        phone: v.phone,
        address: v.address,
        products: items,
        totalAmount: total,
        status: 'Chờ xử lý',
        createdAt: moment().format('YYYY-MM-DD'),
      },
    ]);

    setVisible(false);
    form.resetFields();
  };

  // ================= RENDER =================
  return (
    <>
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}><Card><Statistic title="Sản phẩm" value={products.length} /></Card></Col>
        <Col span={6}><Card><Statistic title="Giá trị kho" value={totalStockValue} /></Card></Col>
        <Col span={6}><Card><Statistic title="Đơn hàng" value={orders.length} /></Card></Col>
        <Col span={6}><Card><Statistic title="Doanh thu" value={revenue} /></Card></Col>
      </Row>

      <Tabs defaultActiveKey="1">
        <TabPane tab="Quản lý Sản phẩm" key="1">
          <Table rowKey="id" columns={productColumns} dataSource={products} pagination={{ pageSize: 5 }} />
        </TabPane>

        <TabPane tab="Quản lý Đơn hàng" key="2">
          <Button type="primary" onClick={() => setVisible(true)} style={{ marginBottom: 16 }}>
            Tạo đơn hàng
          </Button>
          <Table rowKey="id" columns={orderColumns} dataSource={orders} />
        </TabPane>
      </Tabs>

      <Modal
        visible={visible}
        title="Tạo đơn hàng"
        onCancel={() => setVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={submitOrder}>
          <Form.Item name="customerName" label="Tên khách hàng" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="SĐT" rules={[{ required: true, pattern: /^\d{10,11}$/ }]}>
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="products" label="Sản phẩm" rules={[{ required: true }]}>
            <Select mode="multiple">
              {products.map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>

          {form.getFieldValue('products')?.map((id: number) => {
            const p = products.find(x => x.id === id)!;
            return (
              <Form.Item
                key={id}
                name={`qty_${id}`}
                label={`Số lượng ${p.name}`}
                rules={[{ required: true, type: 'number', max: p.quantity }]}
              >
                <InputNumber min={1} max={p.quantity} />
              </Form.Item>
            );
          })}
        </Form>
      </Modal>
    </>
  );
}
