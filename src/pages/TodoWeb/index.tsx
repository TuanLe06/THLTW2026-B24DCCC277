import React, { useEffect, useState } from 'react';
import {Row, Col, Table, Button, Input,Select, Modal, Form, DatePicker, Progress,} from 'antd';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import moment from 'moment';

const { Option } = Select;

type Status = 'todo' | 'doing' | 'done';
type Priority = 'Cao' | 'Trung bình' | 'Thấp';
type TabKey = 'dashboard' | 'kanban' | 'list';

interface Task {
  id: number;
  title: string;
  desc: string;
  deadline: string;
  priority: Priority;
  status: Status;
  tag: string;
}

const LS_KEY = 'KANBAN_TASKS_V3';

const COLOR = {
  primary: '#185FA5',
  primaryLight: '#E6F1FB',
};

const isOverdue = (t: Task) =>
  moment(t.deadline).isBefore(moment(), 'day') && t.status !== 'done';

const PriorityPill: React.FC<{ priority: Priority }> = ({ priority }) => {
  const map: Record<Priority, { bg: string; color: string; label: string }> = {
    Cao: { bg: '#FEF2F2', color: '#991B1B', label: 'Cao' },
    'Trung bình': { bg: '#FFFBEB', color: '#92400E', label: 'TB' },
    Thấp: { bg: '#F0FDF4', color: '#166534', label: 'Thấp' },
  };
  const s = map[priority];
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: s.bg, color: s.color, whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  );
};

const StatusPill: React.FC<{ status: Status }> = ({ status }) => {
  const map: Record<Status, { bg: string; color: string; label: string }> = {
    todo: { bg: '#F4F4F5', color: '#52525B', label: 'Cần làm' },
    doing: { bg: '#E6F1FB', color: '#185FA5', label: 'Đang làm' },
    done: { bg: '#F0FDF4', color: '#166534', label: 'Hoàn thành' },
  };
  const s = map[status];
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: s.bg, color: s.color, whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  );
};


const globalStyle = `
  * { box-sizing: border-box; }

  .tb-topbar {
    background: #fff;
    border-bottom: 0.5px solid #E5E7EB;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    height: 52px;
    position: sticky;
    top: 0;
    z-index: 100;
    gap: 12px;
  }

  .tb-nav { display: flex; gap: 4px; }

  .tb-nav-btn {
    padding: 6px 16px; border-radius: 8px;
    font-size: 13px; border: none; cursor: pointer;
    transition: all .15s; white-space: nowrap;
  }

  .tb-add-btn {
    background: #185FA5; color: #fff;
    border: none; border-radius: 8px;
    padding: 0 16px; height: 34px;
    font-size: 13px; font-weight: 500;
    cursor: pointer; white-space: nowrap; flex-shrink: 0;
  }

  .tb-page { max-width: 1280px; margin: 0 auto; padding: 0 28px; }

  /* Stat grid: 4 cols → 2 cols on small */
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin-bottom: 14px;
  }

  /* Mid row: 2 cols → 1 col on small */
  .mid-grid {
    display: grid;
    grid-template-columns: 5fr 7fr;
    gap: 14px;
  }

  /* Kanban: 3 cols → 1 col on mobile */
  .kanban-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .card-box {
    background: #fff;
    border-radius: 12px;
    border: 0.5px solid #E5E7EB;
    padding: 20px 22px;
  }

  .task-item {
    background: #fff;
    border-radius: 10px;
    border: 0.5px solid #E5E7EB;
    padding: 12px 14px;
    margin-bottom: 10px;
    cursor: grab;
  }

  /* Table scroll wrapper */
  .table-wrap {
    background: #fff;
    border-radius: 12px;
    border: 0.5px solid #E5E7EB;
    overflow: hidden;
    overflow-x: auto;
  }

  /* Filter bar */
  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    margin-bottom: 16px;
  }

  @media (max-width: 1024px) {
    .tb-page { padding: 0 16px; }
    .tb-topbar { padding: 0 16px; }
    .stat-grid { grid-template-columns: repeat(2, 1fr); }
    .mid-grid { grid-template-columns: 1fr; }
    .kanban-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @media (max-width: 768px) {
    .tb-topbar { padding: 0 12px; height: auto; flex-wrap: wrap; padding-top: 10px; padding-bottom: 10px; }
    .tb-nav { flex-wrap: wrap; }
    .tb-nav-btn { padding: 5px 10px; font-size: 12px; }
    .stat-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .mid-grid { grid-template-columns: 1fr; }
    .kanban-grid { grid-template-columns: 1fr; }
    .card-box { padding: 14px 14px; }
    .tb-page { padding: 0 12px; }
  }

  @media (max-width: 480px) {
    .stat-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .tb-nav-btn { padding: 4px 8px; font-size: 11px; }
  }
`;

const DashboardPage: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const overdueCount = tasks.filter(isOverdue).length;
  const highCount = tasks.filter((t) => t.priority === 'Cao' && t.status !== 'done').length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const doingCount = tasks.filter((t) => t.status === 'doing').length;
  const recent = [...tasks].sort((a, b) => b.id - a.id).slice(0, 5);

  const statCards = [
    { label: 'Tổng task', value: total, sub: 'tháng này', iconBg: '#E6F1FB', icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" fill="#185FA5"/><rect x="9" y="2" width="5" height="5" rx="1" fill="#185FA5"/><rect x="2" y="9" width="5" height="5" rx="1" fill="#185FA5"/><rect x="9" y="9" width="5" height="5" rx="1" fill="#185FA5"/></svg> },
    { label: 'Hoàn thành', value: doneCount, sub: `${percent}% tổng số`, iconBg: '#F0FDF4', icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8l3.5 3.5L13 4" stroke="#166534" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
    { label: 'Quá hạn', value: overdueCount, sub: 'cần xử lý', iconBg: '#FEF2F2', icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#991B1B" strokeWidth="1.5"/><path d="M8 5v3.5" stroke="#991B1B" strokeWidth="1.5" strokeLinecap="round"/><circle cx="8" cy="11" r=".8" fill="#991B1B"/></svg> },
    { label: 'Ưu tiên cao', value: highCount, sub: 'task cấp bách', iconBg: '#FFFBEB', icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2l1.5 3.5H13l-2.8 2 1.1 3.5L8 9l-3.3 2 1.1-3.5L3 5.5h3.5L8 2z" fill="#D97706"/></svg> },
  ];

  return (
    <div style={{ padding: '24px 0' }}>
      <div className="stat-grid">
        {statCards.map((c) => (
          <div key={c.label} className="card-box" style={{ padding: '18px 20px' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: c.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              {c.icon}
            </div>
            <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 26, fontWeight: 600, color: '#111827', lineHeight: 1.1 }}>{c.value}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="mid-grid">
        <div className="card-box">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 16 }}>Phân bổ trạng thái</div>
          {[
            { label: 'Cần làm', count: todoCount, color: '#9CA3AF' },
            { label: 'Đang làm', count: doingCount, color: '#185FA5' },
            { label: 'Hoàn thành', count: doneCount, color: '#22C55E' },
          ].map((row) => (
            <div key={row.label} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: '#6B7280' }}>{row.label}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: '#374151' }}>{row.count}</span>
              </div>
              <div style={{ height: 6, background: '#F3F4F6', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: total > 0 ? `${Math.round((row.count / total) * 100)}%` : '0%', height: '100%', background: row.color, borderRadius: 3 }} />
              </div>
            </div>
          ))}
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '0.5px solid #F3F4F6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#6B7280' }}>Tiến độ tổng thể</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#22C55E' }}>{percent}%</span>
            </div>
            <Progress percent={percent} showInfo={false} strokeColor="#22C55E" trailColor="#F3F4F6" strokeWidth={6} />
          </div>
        </div>

        <div className="card-box">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 14 }}>5 task gần nhất</div>
          {recent.length === 0 ? (
            <div style={{ color: '#9CA3AF', fontSize: 13 }}>Chưa có task nào.</div>
          ) : (
            recent.map((t, i) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 0', borderBottom: i < recent.length - 1 ? '0.5px solid #F3F4F6' : 'none', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: isOverdue(t) ? '#DC2626' : '#9CA3AF', marginTop: 2 }}>
                    {isOverdue(t) ? '⚠ ' : ''}Hết hạn: {t.deadline}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <PriorityPill priority={t.priority} />
                  <StatusPill status={t.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const KanbanPage: React.FC<{
  tasks: Task[];
  onDragEnd: (r: any) => void;
  onEdit: (t: Task) => void;
}> = ({ tasks, onDragEnd, onEdit }) => {
  const cols: { key: Status; label: string; accent: string; colBg: string }[] = [
    { key: 'todo', label: 'Cần làm', accent: '#9CA3AF', colBg: '#F9FAFB' },
    { key: 'doing', label: 'Đang làm', accent: '#185FA5', colBg: '#EBF4FF' },
    { key: 'done', label: 'Hoàn thành', accent: '#22C55E', colBg: '#F0FDF4' },
  ];
  const buckets: Record<Status, Task[]> = {
    todo: tasks.filter((t) => t.status === 'todo'),
    doing: tasks.filter((t) => t.status === 'doing'),
    done: tasks.filter((t) => t.status === 'done'),
  };

  return (
    <div style={{ padding: '24px 0' }}>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-grid">
          {cols.map((col) => (
            <div key={col.key} style={{ background: col.colBg, borderRadius: 12, border: '0.5px solid #E5E7EB', padding: '14px 12px', minHeight: 360 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.accent, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.6px', color: '#374151', textTransform: 'uppercase' }}>{col.label}</span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, background: '#fff', border: '0.5px solid #E5E7EB', borderRadius: 20, padding: '1px 9px', color: '#6B7280' }}>
                  {buckets[col.key].length}
                </span>
              </div>

              <Droppable droppableId={col.key}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} style={{ minHeight: 40 }}>
                    {buckets[col.key].map((t, index) => (
                      <Draggable draggableId={String(t.id)} index={index} key={t.id}>
                        {(p) => (
                          <div
                            ref={p.innerRef}
                            {...p.draggableProps}
                            {...p.dragHandleProps}
                            className="task-item"
                            style={{
                              ...p.draggableProps.style,
                              opacity: t.status === 'done' ? 0.7 : 1,
                              borderLeft: col.key === 'doing' ? `3px solid ${col.accent}` : '0.5px solid #E5E7EB',
                              borderRadius: col.key === 'doing' ? '0 10px 10px 0' : 10,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6, marginBottom: 5 }}>
                              <span style={{ fontSize: 13, fontWeight: 500, color: '#111827', textDecoration: t.status === 'done' ? 'line-through' : 'none', lineHeight: 1.4, flex: 1, minWidth: 0, wordBreak: 'break-word' }}>
                                {t.title}
                              </span>
                              <PriorityPill priority={t.priority} />
                            </div>
                            {t.desc && <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8, lineHeight: 1.5, wordBreak: 'break-word' }}>{t.desc}</div>}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
                              <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: 11, color: isOverdue(t) ? '#DC2626' : '#9CA3AF', fontWeight: isOverdue(t) ? 600 : 400 }}>
                                  {isOverdue(t) ? '⚠ ' : '📅 '}{t.deadline}
                                </span>
                                {t.tag && <span style={{ fontSize: 11, background: '#F3F4F6', color: '#6B7280', padding: '1px 7px', borderRadius: 10 }}>{t.tag}</span>}
                              </div>
                              <button onClick={() => onEdit(t)} style={{ fontSize: 11, color: '#185FA5', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 500, flexShrink: 0 }}>
                                Sửa
                              </button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

const TaskListPage: React.FC<{
  tasks: Task[];
  onEdit: (t: Task) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
}> = ({ tasks, onEdit, onDelete, onAdd }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | undefined>();

  const filtered = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) &&
      (!filterStatus || t.status === filterStatus)
  );

  const columns = [
    {
      title: 'Tên task', dataIndex: 'title', ellipsis: true,
      render: (v: string, r: Task) => (
        <span style={{ fontWeight: 500, color: r.status === 'done' ? '#9CA3AF' : '#111827', textDecoration: r.status === 'done' ? 'line-through' : 'none' }}>{v}</span>
      ),
    },
    {
      title: 'Deadline', dataIndex: 'deadline', width: 120,
      sorter: (a: Task, b: Task) => moment(a.deadline).unix() - moment(b.deadline).unix(),
      render: (v: string, r: Task) => (
        <span style={{ fontSize: 13, color: isOverdue(r) ? '#DC2626' : '#374151', fontWeight: isOverdue(r) ? 600 : 400 }}>
          {isOverdue(r) ? '⚠ ' : ''}{v}
        </span>
      ),
    },
    { title: 'Ưu tiên', width: 90, render: (_: any, r: Task) => <PriorityPill priority={r.priority} /> },
    { title: 'Trạng thái', width: 110, render: (_: any, r: Task) => <StatusPill status={r.status} /> },
    {
      title: 'Tag', width: 90,
      render: (_: any, r: Task) => r.tag ? (
        <span style={{ fontSize: 11, background: '#F3F4F6', color: '#6B7280', padding: '2px 8px', borderRadius: 10 }}>{r.tag}</span>
      ) : null,
    },
    {
      title: '', width: 110,
      render: (_: any, r: Task) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => onEdit(r)} style={{ fontSize: 12, color: '#185FA5', background: '#E6F1FB', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontWeight: 500 }}>Sửa</button>
          <button onClick={() => onDelete(r.id)} style={{ fontSize: 12, color: '#DC2626', background: '#FEF2F2', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontWeight: 500 }}>Xóa</button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px 0' }}>
      <div className="filter-bar">
        <Input
          placeholder="Tìm kiếm theo tên..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 260, borderRadius: 8, flex: '1 1 160px' }}
          prefix={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.5" stroke="#9CA3AF" strokeWidth="1.3"/><path d="M9.5 9.5L12 12" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round"/></svg>}
        />
        <Select placeholder="Lọc trạng thái" style={{ width: 150, borderRadius: 8, flex: '0 0 150px' }} onChange={setFilterStatus} allowClear>
          <Option value="todo">Cần làm</Option>
          <Option value="doing">Đang làm</Option>
          <Option value="done">Hoàn thành</Option>
        </Select>
        <button
          onClick={onAdd}
          style={{ marginLeft: 'auto', background: '#185FA5', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 16px', fontSize: 13, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          + Thêm task
        </button>
      </div>

      <div className="table-wrap">
        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 8, size: 'small' }}
          size="middle"
          scroll={{ x: 600 }}
        />
      </div>
    </div>
  );
};

const IndexPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form] = Form.useForm();
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    const d = localStorage.getItem(LS_KEY);
    if (d) setTasks(JSON.parse(d));
  }, []);
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  if (!ready) return null;

  const openModal = (t?: Task) => {
    setEditing(t || null);
    setModalOpen(true);
    if (t) form.setFieldsValue({ ...t, deadline: moment(t.deadline) });
    else form.resetFields();
  };

  const saveTask = () => {
    form.validateFields().then((v) => {
      const newTask: Task = {
        id: editing ? editing.id : Date.now(),
        title: v.title, desc: v.desc || '',
        deadline: v.deadline.format('YYYY-MM-DD'),
        priority: v.priority, tag: v.tag || '',
        status: editing ? editing.status : 'todo',
      };
      setTasks((s) =>
        editing ? s.map((t) => (t.id === editing.id ? newTask : t)) : [newTask, ...s]
      );
      setModalOpen(false);
      setEditing(null);
    });
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'kanban', label: 'Kanban' },
    { key: 'list', label: 'Danh sách' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB' }}>
      <style>{globalStyle}</style>

      <div className="tb-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#185FA5' }} />
          <span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>TaskBoard</span>
        </div>

        <nav className="tb-nav">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className="tb-nav-btn"
              onClick={() => setActiveTab(tab.key)}
              style={{
                fontWeight: activeTab === tab.key ? 600 : 400,
                color: activeTab === tab.key ? '#185FA5' : '#6B7280',
                background: activeTab === tab.key ? '#E6F1FB' : 'transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <button className="tb-add-btn" onClick={() => openModal()}>+ Thêm task</button>
      </div>

      <div className="tb-page">
        {activeTab === 'dashboard' && <DashboardPage tasks={tasks} />}
        {activeTab === 'kanban' && (
          <KanbanPage tasks={tasks} onDragEnd={(r) => {
            if (!r.destination) return;
            const id = Number(r.draggableId);
            const newStatus = r.destination.droppableId as Status;
            setTasks((s) => s.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
          }} onEdit={openModal} />
        )}
        {activeTab === 'list' && (
          <TaskListPage
            tasks={tasks}
            onEdit={openModal}
            onDelete={(id) => setTasks((s) => s.filter((t) => t.id !== id))}
            onAdd={() => openModal()}
          />
        )}
      </div>

      <Modal
        visible={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={saveTask}
        title={<span style={{ fontSize: 15, fontWeight: 600 }}>{editing ? 'Sửa task' : 'Thêm task mới'}</span>}
        okText="Lưu"
        cancelText="Huỷ"
        okButtonProps={{ style: { background: '#185FA5', border: 'none', borderRadius: 8, fontWeight: 500 } }}
        cancelButtonProps={{ style: { borderRadius: 8 } }}
        width="min(520px, 95vw)"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item name="title" label="Tên task" rules={[{ required: true, message: 'Vui lòng nhập tên task' }]}>
            <Input style={{ borderRadius: 8 }} />
          </Form.Item>
          <Form.Item name="desc" label="Mô tả">
            <Input style={{ borderRadius: 8 }} />
          </Form.Item>
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item name="deadline" label="Deadline" rules={[{ required: true, message: 'Vui lòng chọn deadline' }]}>
                <DatePicker style={{ width: '100%', borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="priority" label="Ưu tiên" rules={[{ required: true, message: 'Chọn mức ưu tiên' }]}>
                <Select style={{ borderRadius: 8 }}>
                  <Option value="Cao">🔴 Cao</Option>
                  <Option value="Trung bình">🟡 Trung bình</Option>
                  <Option value="Thấp">🟢 Thấp</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="tag" label="Tag">
            <Input placeholder="VD: frontend, bug, feature..." style={{ borderRadius: 8 }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default IndexPage;