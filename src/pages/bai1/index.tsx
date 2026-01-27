import { useEffect, useState } from 'react';
import {Button,Form,Input,InputNumber,Modal,Popconfirm,Table,message,Space} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SANPHAM_DATA, Product } from '@/models/sanpham';

const { Search } = Input;

const BaiTap1 = () => {
    const [formthamchieu]=Form.useForm();
    const [data, setData] = useState<Product[]>([]);
    const [visible, setVisible] = useState(false);
    const [keyword, setKeyword] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const [form] = Form.useForm();

    // Khởi tạo dữ liệu mẫu
    useEffect(() => {
        setData(SANPHAM_DATA);
    }, []);

    // Tìm kiếm realtime (không phân biệt hoa thường)
    const filteredData = data.filter((item) =>
        item.name.toLowerCase().includes(keyword.toLowerCase()),
    );

    // Thêm sản phẩm
    const handleAddProduct = (values: any) => {
        const newProduct: Product = {
            id: Date.now(),
            ...values,
        };

        setData([newProduct, ...data]);
        setVisible(false);
        message.success('Thêm sản phẩm thành công!');
    };

    // Xóa sản phẩm
    const handleDelete = (id: number) => {
        setData(data.filter((item) => item.id !== id));
        message.success('Xóa sản phẩm thành công!');
    };
    // Sửa sản phẩm
    const handleEdit=(record: Product)=>{
        setEditingProduct(record);
        setIsEditModalOpen(true);
        form.setFieldsValue({
            name:record.name,
            price:record.price,
            quantity:record.quantity,
        });  
    };
    const handleUpdateProduct = (values: any) => {
        if (!editingProduct) return;

        const updatedProduct: Product = {
            ...editingProduct,
            ...values,
        };

        setData((prev) =>
            prev.map((item) =>
                item.id === editingProduct.id ? updatedProduct : item
            )
        );

        message.success('Cập nhật sản phẩm thành công!');
        setIsEditModalOpen(false);
        setEditingProduct(null);
        form.resetFields();
    };


    const columns: ColumnsType<Product> = [
        {
            title: 'STT',
            render: (_, __, index) => index + 1,
            width: 60,
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'name',
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            render: (price) => `${price.toLocaleString()} đ`,
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
        },
        {
            title: 'Thao tác',
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        onClick={() => handleEdit(record)}
                        > 
                        Sửa
                        </Button>
                    <Popconfirm
                        title="Bạn có chắc chắn muốn xóa sản phẩm này?"
                        okText="Xóa"
                        cancelText="Hủy"
                        onConfirm={() => handleDelete(record.id)}
                    >
                        <Button danger>Xóa</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            {/* Tìm kiếm */}
            <Search
                placeholder="Tìm kiếm sản phẩm..."
                allowClear
                style={{ width: 300, marginBottom: 16 }}
                onChange={(e) => setKeyword(e.target.value)}
            />

            {/* Thêm sản phẩm */}
            <Button
                type="primary"
                style={{ marginLeft: 16 }}
                onClick={() => setVisible(true)}
            >
                Thêm sản phẩm
            </Button>

            {/* Bảng sản phẩm */}
            <Table
                rowKey="id"
                columns={columns}
                dataSource={filteredData}
                style={{ marginTop: 16 }}
                pagination={{ pageSize: 5 }}
            />

            {/* Modal thêm sản phẩm */}
            <Modal
                visible={visible}
                title="Thêm sản phẩm mới"
                footer={null}
                onCancel={() => setVisible(false)}
                destroyOnClose
            >
                <Form onFinish={handleAddProduct}>
                    <Form.Item
                        label="Tên sản phẩm"
                        name="name"
                        rules={[
                            { required: true, message: 'Tên sản phẩm là bắt buộc' },
                        ]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Giá"
                        name="price"
                        rules={[
                            { required: true, message: 'Giá là bắt buộc' },
                            {
                                type: 'number',
                                min: 1,
                                message: 'Giá phải là số dương',
                            },
                        ]}
                    >
                        <InputNumber style={{ width: '100%' }} min={1} />
                    </Form.Item>

                    <Form.Item
                        label="Số lượng"
                        name="quantity"
                        rules={[
                            { required: true, message: 'Số lượng là bắt buộc' },
                            {
                                type: 'number',
                                min: 1,
                                message: 'Số lượng phải là số nguyên dương',
                            },
                        ]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={1}
                            precision={0}
                        />
                    </Form.Item>

                    <div style={{ textAlign: 'right' }}>
                        <Button type="primary" htmlType="submit">
                            Thêm
                        </Button>
                        <Button
                            style={{ marginLeft: 8 }}
                            onClick={() => setVisible(false)}
                        >
                            Hủy
                        </Button>
                    </div>
                </Form>
            </Modal>
            {/* Modal sửa sản phẩm */}
            <Modal
                visible={isEditModalOpen}
                title="sửa sản phẩm"
                footer={null}
                onCancel={() => setIsEditModalOpen(false)}
                destroyOnClose
            >
                <Form onFinish={handleUpdateProduct} form={formthamchieu}>
                    <Form.Item
                    label="Tên sản phẩm"
                    name="name"
                    rules={[{required:true, message:'Tên sản phẩm là bắt buộc'}]}
                    >
                        <Input/>
                    </Form.Item>
                    <Form.Item
                        label="Giá"
                        name="price"
                        rules={[
                            { required: true, message: 'Giá là bắt buộc' },
                            {
                                type: 'number',
                                min: 1,
                                message: 'Giá phải là số dương',
                            },
                        ]}
                    >
                        <InputNumber style={{ width: '100%' }} min={1} />
                    </Form.Item>

                    <Form.Item
                        label="Số lượng"
                        name="quantity"
                        rules={[
                            { required: true, message: 'Số lượng là bắt buộc' },
                            {
                                type: 'number',
                                min: 1,
                                message: 'Số lượng phải là số nguyên dương',
                            },
                        ]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={1}
                            precision={0}
                        />
                    </Form.Item>
                    <div style={{ textAlign: 'right' }}>
                        <Button type="primary" htmlType="submit">
                            Cập nhật
                        </Button>
                        <Button
                            style={{ marginLeft: 8 }}
                            onClick={() => setVisible(false)}
                        >
                            Hủy
                        </Button>
                    </div>
                </Form>
            </Modal>

        </div>
    );
};

export default BaiTap1;

