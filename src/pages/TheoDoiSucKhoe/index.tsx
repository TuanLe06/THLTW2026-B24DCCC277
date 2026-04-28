import React, { useState, useMemo } from 'react';
import {Tabs,Card,Row,Col,Table,Button,Modal,Form,Input,InputNumber,Select,DatePicker,Tag,Progress,Popconfirm,Drawer,Segmented,message,Statistic,Space,Typography,} from 'antd';
import {PlusOutlined,EditOutlined,DeleteOutlined,FireOutlined,CalendarOutlined,TrophyOutlined,ThunderboltOutlined,} from '@ant-design/icons';
import moment from 'moment';
import { Workout, Health, Goal, Exercise } from '@/models/fitness';

const { TabPane } = Tabs;
const { RangePicker } = DatePicker;
const { Text } = Typography;

const SEED_EXERCISES: Exercise[] = [
  { id: 1, name: 'Chạy bộ', group: 'Full Body', level: 'Dễ', desc: 'Cardio cơ bản, đốt calo hiệu quả', caloPerHour: 500, guide: 'Giữ nhịp thở đều, chạy 30-60 phút.' },
  { id: 2, name: 'Push-up', group: 'Chest', level: 'Dễ', desc: 'Tập ngực, vai, tay sau', caloPerHour: 300, guide: 'Giữ thân thẳng, hạ ngực xuống gần sàn.' },
  { id: 3, name: 'Squat', group: 'Legs', level: 'Trung bình', desc: 'Tập đùi, mông toàn diện', caloPerHour: 350, guide: 'Gối không vượt quá mũi chân, lưng thẳng.' },
  { id: 4, name: 'Pull-up', group: 'Back', level: 'Khó', desc: 'Tập lưng, tay trước', caloPerHour: 400, guide: 'Kéo người lên đến cằm qua xà.' },
  { id: 5, name: 'Plank', group: 'Core', level: 'Trung bình', desc: 'Tăng cường cơ bụng & ổn định', caloPerHour: 250, guide: 'Giữ thân thẳng, thở đều, 30-60 giây/set.' },
  { id: 6, name: 'Shoulder Press', group: 'Shoulders', level: 'Trung bình', desc: 'Tập vai toàn diện', caloPerHour: 300, guide: 'Đẩy tạ lên thẳng, không ưỡn lưng.' },
];

const calcBMI = (w: number, h: number) => Number((w / ((h / 100) ** 2)).toFixed(1));

const bmiTag = (bmi: number) => {
  if (bmi < 18.5) return <Tag color="blue">Thiếu cân</Tag>;
  if (bmi < 25) return <Tag color="green">Bình thường</Tag>;
  if (bmi < 30) return <Tag color="gold">Thừa cân</Tag>;
  return <Tag color="red">Béo phì</Tag>;
};

const levelColor = (l: string) =>
  l === 'Dễ' ? 'green' : l === 'Trung bình' ? 'orange' : 'red';

const goalStatusColor = (s: string) =>
  s === 'Đã đạt' ? 'green' : s === 'Đã hủy' ? 'red' : 'blue';

const Page: React.FC = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [healths, setHealths] = useState<Health[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>(SEED_EXERCISES);

  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [workoutSearch, setWorkoutSearch] = useState('');
  const [workoutTypeFilter, setWorkoutTypeFilter] = useState<string>('');
  const [workoutDateRange, setWorkoutDateRange] = useState<[moment.Moment, moment.Moment] | null>(null);
  const [workoutForm] = Form.useForm();

  const [healthOpen, setHealthOpen] = useState(false);
  const [editingHealth, setEditingHealth] = useState<Health | null>(null);
  const [healthForm] = Form.useForm();

  const [goalDrawerOpen, setGoalDrawerOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [goalStatusFilter, setGoalStatusFilter] = useState<string>('Tất cả');
  const [goalForm] = Form.useForm();

  const [exerciseOpen, setExerciseOpen] = useState(false);
  const [exerciseCRUDOpen, setExerciseCRUDOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [exSearch, setExSearch] = useState('');
  const [exGroupFilter, setExGroupFilter] = useState('');
  const [exLevelFilter, setExLevelFilter] = useState('');
  const [exForm] = Form.useForm();

  const thisMonth = moment().format('YYYY-MM');
  const monthWorkouts = workouts.filter((w) => w.date.startsWith(thisMonth));
  const totalCalo = monthWorkouts.reduce((a, b) => a + b.calo, 0);

  const streak = useMemo(() => {
    const days = new Set(workouts.map((w) => w.date));
    let count = 0;
    let d = moment();
    while (days.has(d.format('YYYY-MM-DD'))) {
      count++;
      d = d.subtract(1, 'day');
    }
    return count;
  }, [workouts]);

  const goalDone = goals.length
    ? Math.round((goals.filter((g) => g.status === 'Đã đạt').length / goals.length) * 100)
    : 0;

  const recentWorkouts = useMemo(
    () => [...workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [workouts]
  );

  const weeklyChartData = useMemo(() => {
    const weeks = [
      { name: 'Tuần 1', count: 0 },
      { name: 'Tuần 2', count: 0 },
      { name: 'Tuần 3', count: 0 },
      { name: 'Tuần 4', count: 0 },
      { name: 'Tuần 5', count: 0 },
    ];
    monthWorkouts.forEach((w) => {
      const day = parseInt(w.date.split('-')[2], 10);
      const weekIdx = Math.min(Math.ceil(day / 7) - 1, 4);
      weeks[weekIdx].count++;
    });
    return weeks;
  }, [monthWorkouts]);

  const weightChartData = useMemo(() => {
    return [...healths]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((h) => ({ name: h.date, weight: h.weight }));
  }, [healths]);

  const openAddWorkout = () => {
    setEditingWorkout(null);
    workoutForm.resetFields();
    setWorkoutOpen(true);
  };

  const openEditWorkout = (w: Workout) => {
    setEditingWorkout(w);
    workoutForm.setFieldsValue({ ...w, date: moment(w.date) });
    setWorkoutOpen(true);
  };

  const saveWorkout = () => {
    workoutForm.validateFields().then((v) => {
      const record: Workout = {
        id: editingWorkout?.id ?? Date.now(),
        ...v,
        date: v.date.format('YYYY-MM-DD'),
      };
      if (editingWorkout) {
        setWorkouts(workouts.map((w) => (w.id === record.id ? record : w)));
      } else {
        setWorkouts([record, ...workouts]);
      }
      setWorkoutOpen(false);
      workoutForm.resetFields();
      message.success(editingWorkout ? 'Đã cập nhật buổi tập' : 'Đã thêm buổi tập');
    });
  };

  const deleteWorkout = (id: number) => {
    setWorkouts(workouts.filter((w) => w.id !== id));
    message.success('Đã xóa buổi tập');
  };

  const filteredWorkouts = workouts.filter((w) => {
    const matchSearch =
      w.type.toLowerCase().includes(workoutSearch.toLowerCase()) ||
      (w.note || '').toLowerCase().includes(workoutSearch.toLowerCase());
    const matchType = workoutTypeFilter ? w.type === workoutTypeFilter : true;
    const matchDate = workoutDateRange
      ? moment(w.date).isBetween(workoutDateRange[0], workoutDateRange[1], 'day', '[]')
      : true;
    return matchSearch && matchType && matchDate;
  });

  const openAddHealth = () => {
    setEditingHealth(null);
    healthForm.resetFields();
    setHealthOpen(true);
  };

  const openEditHealth = (h: Health) => {
    setEditingHealth(h);
    healthForm.setFieldsValue({ ...h, date: moment(h.date) });
    setHealthOpen(true);
  };

  const saveHealth = () => {
    healthForm.validateFields().then((v) => {
      const bmi = calcBMI(v.weight, v.height);
      const record: Health = {
        id: editingHealth?.id ?? Date.now(),
        ...v,
        date: v.date.format('YYYY-MM-DD'),
        bmi,
      };
      if (editingHealth) {
        setHealths(healths.map((h) => (h.id === record.id ? record : h)));
      } else {
        setHealths([record, ...healths]);
      }
      setHealthOpen(false);
      healthForm.resetFields();
      message.success('Đã lưu chỉ số sức khỏe');
    });
  };

  const deleteHealth = (id: number) => {
    setHealths(healths.filter((h) => h.id !== id));
    message.success('Đã xóa');
  };

  const openAddGoal = () => {
    setEditingGoal(null);
    goalForm.resetFields();
    setGoalDrawerOpen(true);
  };

  const openEditGoal = (g: Goal) => {
    setEditingGoal(g);
    goalForm.setFieldsValue({ ...g, deadline: moment(g.deadline) });
    setGoalDrawerOpen(true);
  };

  const saveGoal = () => {
    goalForm.validateFields().then((v) => {
      const record: Goal = {
        id: editingGoal?.id ?? Date.now(),
        ...v,
        deadline: v.deadline.format('YYYY-MM-DD'),
      };
      if (editingGoal) {
        setGoals(goals.map((g) => (g.id === record.id ? record : g)));
      } else {
        setGoals([record, ...goals]);
      }
      setGoalDrawerOpen(false);
      goalForm.resetFields();
      message.success('Đã lưu mục tiêu');
    });
  };

  const deleteGoal = (id: number) => {
    setGoals(goals.filter((g) => g.id !== id));
    message.success('Đã xóa mục tiêu');
  };

  const updateGoalCurrent = (id: number, val: number) => {
    setGoals(goals.map((g) => (g.id === id ? { ...g, current: val } : g)));
  };

  const filteredGoals = goals.filter((g) =>
    goalStatusFilter === 'Tất cả' ? true : g.status === goalStatusFilter
  );

  const openAddExercise = () => {
    setEditingExercise(null);
    exForm.resetFields();
    setExerciseCRUDOpen(true);
  };

  const openEditExercise = (e: Exercise) => {
    setEditingExercise(e);
    exForm.setFieldsValue(e);
    setExerciseCRUDOpen(true);
  };

  const saveExercise = () => {
    exForm.validateFields().then((v) => {
      const record: Exercise = { id: editingExercise?.id ?? Date.now(), ...v };
      if (editingExercise) {
        setExercises(exercises.map((e) => (e.id === record.id ? record : e)));
      } else {
        setExercises([...exercises, record]);
      }
      setExerciseCRUDOpen(false);
      exForm.resetFields();
      message.success('Đã lưu bài tập');
    });
  };

  const deleteExercise = (id: number) => {
    setExercises(exercises.filter((e) => e.id !== id));
    message.success('Đã xóa bài tập');
  };

  const filteredExercises = exercises.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(exSearch.toLowerCase());
    const matchGroup = exGroupFilter ? e.group === exGroupFilter : true;
    const matchLevel = exLevelFilter ? e.level === exLevelFilter : true;
    return matchSearch && matchGroup && matchLevel;
  });

  return (
    <div style={{ padding: 20 }}>
      <Tabs defaultActiveKey="1">

        <TabPane tab="Dashboard" key="1">
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Buổi tập trong tháng"
                  value={monthWorkouts.length}
                  prefix={<CalendarOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Calo đã đốt (tháng)"
                  value={totalCalo}
                  prefix={<FireOutlined />}
                  suffix="kcal"
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Streak liên tiếp"
                  value={streak}
                  prefix={<ThunderboltOutlined />}
                  suffix="ngày"
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Mục tiêu hoàn thành"
                  value={goalDone}
                  prefix={<TrophyOutlined />}
                  suffix="%"
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Số buổi tập theo tuần (tháng này)">
                {monthWorkouts.length === 0 ? (
                  <Text type="secondary">Chưa có dữ liệu buổi tập trong tháng.</Text>
                ) : (
                  <div style={{ padding: '20px 0' }}>
                    {weeklyChartData.map((week, index) => {
                      const maxCount = Math.max(...weeklyChartData.map(w => w.count));
                      return (
                        <div key={index} style={{ marginBottom: 16 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <Text strong>{week.name}</Text>
                            <Text>{week.count} buổi</Text>
                          </div>
                          <div style={{
                            height: 24,
                            background: '#f0f0f0',
                            borderRadius: 4,
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              height: '100%',
                              width: maxCount === 0 ? '0%' : `${(week.count / maxCount) * 100}%`,
                              background: '#1890ff',
                              transition: 'width 0.4s ease'
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </Col>

            <Col span={12}>
              <Card title="Thay đổi cân nặng theo thời gian">
                {weightChartData.length < 2 ? (
                  <Text type="secondary">Cần ít nhất 2 lần ghi chỉ số để hiển thị biểu đồ.</Text>
                ) : (
                  <div style={{ padding: '20px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      <Text type="secondary">Ngày</Text>
                      <Text type="secondary">Cân nặng (kg)</Text>
                    </div>
                    {weightChartData.map((item, index) => {
                      const maxWeight = Math.max(...weightChartData.map(w => w.weight));
                      const minWeight = Math.min(...weightChartData.map(w => w.weight));
                      const range = maxWeight - minWeight || 1;
                      const percent = ((item.weight - minWeight) / range) * 100;

                      return (
                        <div key={index} style={{ marginBottom: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text>{item.name}</Text>
                            <Text strong>{item.weight} kg</Text>
                          </div>
                          <div style={{
                            height: 8,
                            background: '#f0f0f0',
                            borderRadius: 4,
                            position: 'relative',
                            marginTop: 4
                          }}>
                            <div style={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              height: '100%',
                              width: `${percent}%`,
                              background: '#52c41a',
                              borderRadius: 4
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Card title="5 buổi tập gần nhất">
            {recentWorkouts.length === 0 ? (
              <Text type="secondary">Chưa có buổi tập nào. Hãy thêm buổi tập đầu tiên!</Text>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentWorkouts.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '8px 12px',
                      background: '#fafafa',
                      borderRadius: 8,
                    }}
                  >
                    <Text type="secondary" style={{ width: 100 }}>{w.date}</Text>
                    <Tag color="blue">{w.type}</Tag>
                    <Text>{w.duration} phút</Text>
                    <Text type="warning">{w.calo} kcal</Text>
                    <Tag color={w.status === 'Hoàn thành' ? 'green' : 'red'}>{w.status}</Tag>
                    {w.note && <Text type="secondary">— {w.note}</Text>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabPane>

        <TabPane tab=" Tập luyện" key="2">
          <Space style={{ marginBottom: 16 }} wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAddWorkout}>
              Thêm buổi tập
            </Button>
            <Input.Search
              placeholder="Tìm theo loại, ghi chú..."
              style={{ width: 240 }}
              onChange={(e) => setWorkoutSearch(e.target.value)}
              allowClear
            />
            <Select
              placeholder="Lọc loại bài tập"
              style={{ width: 180 }}
              allowClear
              onChange={(v) => setWorkoutTypeFilter(v || '')}
            >
              {['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'].map((t) => (
                <Select.Option key={t} value={t}>{t}</Select.Option>
              ))}
            </Select>
            <RangePicker
              onChange={(dates) =>
                setWorkoutDateRange(dates && dates[0] && dates[1] ? [dates[0], dates[1]] : null)
              }
              placeholder={['Từ ngày', 'Đến ngày']}
            />
          </Space>

          <Table
            dataSource={filteredWorkouts}
            rowKey="id"
            columns={[
              { title: 'Ngày', dataIndex: 'date', sorter: (a, b) => a.date.localeCompare(b.date) },
              { title: 'Loại', dataIndex: 'type', render: (v) => <Tag color="blue">{v}</Tag> },
              { title: 'Phút', dataIndex: 'duration' },
              { title: 'Calo', dataIndex: 'calo' },
              { title: 'Ghi chú', dataIndex: 'note', render: (v) => v || '—' },
              {
                title: 'Trạng thái',
                dataIndex: 'status',
                render: (v) => (
                  <Tag color={v === 'Hoàn thành' ? 'green' : 'red'}>{v}</Tag>
                ),
              },
              {
                title: 'Hành động',
                render: (_, r) => (
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditWorkout(r)} />
                    <Popconfirm
                      title="Xác nhận xóa buổi tập này?"
                      onConfirm={() => deleteWorkout(r.id)}
                      okText="Xóa"
                      cancelText="Hủy"
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                ),
              },
            ]}
          />

          <Modal
            title={editingWorkout ? 'Sửa buổi tập' : 'Thêm buổi tập'}
            visible={workoutOpen}
            onOk={saveWorkout}
            onCancel={() => setWorkoutOpen(false)}
            okText="Lưu"
            cancelText="Hủy"
          >
            <Form form={workoutForm} layout="vertical">
              <Form.Item name="date" label="Ngày tập" rules={[{ required: true, message: 'Chọn ngày' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="type" label="Loại bài tập" rules={[{ required: true }]}>
                <Select>
                  {['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'].map((t) => (
                    <Select.Option key={t} value={t}>{t}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="duration" label="Thời lượng (phút)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
              <Form.Item name="calo" label="Calo đốt" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
              <Form.Item name="note" label="Ghi chú">
                <Input />
              </Form.Item>
              <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
                <Select>
                  <Select.Option value="Hoàn thành">Hoàn thành</Select.Option>
                  <Select.Option value="Bỏ lỡ">Bỏ lỡ</Select.Option>
                </Select>
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>

        <TabPane tab=" Sức khỏe" key="3">
          <Button type="primary" icon={<PlusOutlined />} onClick={openAddHealth} style={{ marginBottom: 16 }}>
            Thêm chỉ số
          </Button>

          <Table
            dataSource={healths}
            rowKey="id"
            columns={[
              { title: 'Ngày', dataIndex: 'date', sorter: (a, b) => a.date.localeCompare(b.date) },
              { title: 'Cân nặng (kg)', dataIndex: 'weight' },
              { title: 'Chiều cao (cm)', dataIndex: 'height' },
              {
                title: 'BMI',
                dataIndex: 'bmi',
                render: (_, r) => (
                  <Space>
                    <span>{r.bmi}</span>
                    {bmiTag(r.bmi)}
                  </Space>
                ),
              },
              { title: 'Nhịp tim (bpm)', dataIndex: 'heartRate', render: (v) => v ?? '—' },
              { title: 'Giờ ngủ', dataIndex: 'sleepHours', render: (v) => (v ? `${v}h` : '—') },
              {
                title: 'Hành động',
                render: (_, r) => (
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditHealth(r)} />
                    <Popconfirm
                      title="Xác nhận xóa?"
                      onConfirm={() => deleteHealth(r.id)}
                      okText="Xóa"
                      cancelText="Hủy"
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                ),
              },
            ]}
          />

          <Modal
            title={editingHealth ? 'Sửa chỉ số' : 'Thêm chỉ số sức khỏe'}
            visible={healthOpen}
            onOk={saveHealth}
            onCancel={() => setHealthOpen(false)}
            okText="Lưu"
            cancelText="Hủy"
          >
            <Form form={healthForm} layout="vertical">
              <Form.Item name="date" label="Ngày" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="weight" label="Cân nặng (kg)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={1} step={0.1} />
              </Form.Item>
              <Form.Item name="height" label="Chiều cao (cm)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
              <Form.Item name="heartRate" label="Nhịp tim lúc nghỉ (bpm)">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
              <Form.Item name="sleepHours" label="Giờ ngủ">
                <InputNumber style={{ width: '100%' }} min={0} max={24} step={0.5} />
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>

        <TabPane tab=" Mục tiêu" key="4">
          <Space style={{ marginBottom: 16 }} wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAddGoal}>
              Thêm mục tiêu
            </Button>
            <Segmented
              options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']}
              value={goalStatusFilter}
              onChange={(v) => setGoalStatusFilter(v as string)}
            />
          </Space>

          <Row gutter={[16, 16]}>
            {filteredGoals.map((g) => {
              const percent = Math.min(Math.round((g.current / g.target) * 100), 100);
              return (
                <Col span={6} key={g.id}>
                  <Card
                    title={g.name}
                    extra={
                      <Space>
                        <Button size="small" icon={<EditOutlined />} onClick={() => openEditGoal(g)} />
                        <Popconfirm
                          title="Xác nhận xóa mục tiêu?"
                          onConfirm={() => deleteGoal(g.id)}
                          okText="Xóa"
                          cancelText="Hủy"
                        >
                          <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </Space>
                    }
                  >
                    <Tag color={goalStatusColor(g.status)}>{g.status}</Tag>
                    <Tag style={{ marginLeft: 4 }}>{g.type}</Tag>
                    <Progress percent={percent} style={{ marginTop: 8 }} />
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Text type="secondary">Hiện tại:</Text>
                      <InputNumber
                        size="small"
                        value={g.current}
                        min={0}
                        max={g.target}
                        onChange={(v) => updateGoalCurrent(g.id, v ?? 0)}
                      />
                      <Text>/ {g.target}</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>Deadline: {g.deadline}</Text>
                  </Card>
                </Col>
              );
            })}
            {filteredGoals.length === 0 && (
              <Col span={24}>
                <Text type="secondary">Chưa có mục tiêu nào.</Text>
              </Col>
            )}
          </Row>

          <Drawer
            title={editingGoal ? 'Sửa mục tiêu' : 'Thêm mục tiêu mới'}
            visible={goalDrawerOpen}
            onClose={() => setGoalDrawerOpen(false)}
            width={400}
            footer={
              <Space>
                <Button onClick={() => setGoalDrawerOpen(false)}>Hủy</Button>
                <Button type="primary" onClick={saveGoal}>Lưu</Button>
              </Space>
            }
          >
            <Form form={goalForm} layout="vertical">
              <Form.Item name="name" label="Tên mục tiêu" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="type" label="Loại" rules={[{ required: true }]}>
                <Select>
                  {['Giảm cân', 'Tăng cơ', 'Cải thiện sức bền', 'Khác'].map((t) => (
                    <Select.Option key={t} value={t}>{t}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="target" label="Giá trị mục tiêu" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
              <Form.Item name="current" label="Giá trị hiện tại" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
              <Form.Item name="deadline" label="Deadline" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="status" label="Trạng thái" initialValue="Đang thực hiện">
                <Select>
                  {['Đang thực hiện', 'Đã đạt', 'Đã hủy'].map((s) => (
                    <Select.Option key={s} value={s}>{s}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Form>
          </Drawer>
        </TabPane>

        <TabPane tab=" Thư viện" key="5">
          <Space style={{ marginBottom: 16 }} wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAddExercise}>
              Thêm bài tập
            </Button>
            <Input.Search
              placeholder="Tìm tên bài tập..."
              style={{ width: 250 }}
              onChange={(e) => setExSearch(e.target.value)}
              allowClear
            />

            <Segmented
              options={[
                { label: 'Tất cả', value: '' },
                ...['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'].map(g => ({ label: g, value: g }))
              ]}
              value={exGroupFilter}
              onChange={(v) => setExGroupFilter(v as string)}
            />

            <Segmented
              options={[
                { label: 'Tất cả', value: '' },
                { label: 'Dễ', value: 'Dễ' },
                { label: 'Trung bình', value: 'Trung bình' },
                { label: 'Khó', value: 'Khó' }
              ]}
              value={exLevelFilter}
              onChange={(v) => setExLevelFilter(v as string)}
            />
          </Space>

          <Row gutter={[16, 16]}>
            {filteredExercises.map((e) => (
              <Col span={8} key={e.id}>
                <Card
                  hoverable
                  title={e.name}
                  onClick={() => { setSelectedExercise(e); setExerciseOpen(true); }}
                  extra={
                    <Space onClick={(ev) => ev.stopPropagation()}>
                      <Button size="small" icon={<EditOutlined />} onClick={() => openEditExercise(e)} />
                      <Popconfirm
                        title="Xác nhận xóa bài tập?"
                        onConfirm={() => deleteExercise(e.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  }
                >
                  <Space wrap>
                    <Tag color="purple">{e.group}</Tag>
                    <Tag color={levelColor(e.level)}>{e.level}</Tag>
                  </Space>
                  <p style={{ marginTop: 8, color: '#666' }}>{e.desc}</p>
                  <Text type="secondary"> {e.caloPerHour} kcal/giờ</Text>
                </Card>
              </Col>
            ))}
          </Row>

          <Modal
            title={selectedExercise?.name}
            visible={exerciseOpen}
            onCancel={() => setExerciseOpen(false)}
            footer={null}
          >
            {selectedExercise && (
              <div>
                <Space wrap style={{ marginBottom: 12 }}>
                  <Tag color="purple">{selectedExercise.group}</Tag>
                  <Tag color={levelColor(selectedExercise.level)}>{selectedExercise.level}</Tag>
                  <Tag color="orange">🔥 {selectedExercise.caloPerHour} kcal/giờ</Tag>
                </Space>
                <p><strong>Mô tả:</strong> {selectedExercise.desc}</p>
                <p><strong>Hướng dẫn thực hiện:</strong></p>
                <p>{selectedExercise.guide || 'Chưa có hướng dẫn.'}</p>
              </div>
            )}
          </Modal>

          <Modal
            title={editingExercise ? 'Sửa bài tập' : 'Thêm bài tập'}
            visible={exerciseCRUDOpen}
            onOk={saveExercise}
            onCancel={() => setExerciseCRUDOpen(false)}
            okText="Lưu"
            cancelText="Hủy"
          >
            <Form form={exForm} layout="vertical">
              <Form.Item name="name" label="Tên bài tập" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="group" label="Nhóm cơ" rules={[{ required: true }]}>
                <Select>
                  {['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'].map((g) => (
                    <Select.Option key={g} value={g}>{g}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="level" label="Mức độ khó" rules={[{ required: true }]}>
                <Select>
                  {['Dễ', 'Trung bình', 'Khó'].map((l) => (
                    <Select.Option key={l} value={l}>{l}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="desc" label="Mô tả" rules={[{ required: true }]}>
                <Input.TextArea rows={2} />
              </Form.Item>
              <Form.Item name="caloPerHour" label="Calo đốt/giờ" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
              <Form.Item name="guide" label="Hướng dẫn thực hiện">
                <Input.TextArea rows={3} />
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>

      </Tabs>
    </div>
  );
};

export default Page;