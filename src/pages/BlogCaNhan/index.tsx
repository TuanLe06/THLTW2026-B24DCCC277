import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Table,
  Tag as AntTag,
  Upload,
  message,
  Tabs,
} from 'antd';
import type { UploadFile, RcFile } from 'antd/es/upload/interface';
import { PlusOutlined, LinkOutlined, UploadOutlined } from '@ant-design/icons';
import { Post, Tag, BLOG_KEYS, loadLS, saveLS, slugify } from '@/models/blog';

const renderMarkdown = (text: string): string => {
  const lines = text.split('\n');
  const result: string[] = [];
  let inUl = false;

  for (const line of lines) {
    if (/^### (.+)$/.test(line)) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      result.push(line.replace(/^### (.+)$/, '<h3>$1</h3>'));
    } else if (/^## (.+)$/.test(line)) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      result.push(line.replace(/^## (.+)$/, '<h2>$1</h2>'));
    } else if (/^# (.+)$/.test(line)) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      result.push(line.replace(/^# (.+)$/, '<h1>$1</h1>'));
    } else if (/^- (.+)$/.test(line)) {
      if (!inUl) { result.push('<ul>'); inUl = true; }
      result.push(line.replace(/^- (.+)$/, '<li>$1</li>'));
    } else if (line.trim() === '') {
      if (inUl) { result.push('</ul>'); inUl = false; }
      result.push('');
    } else {
      if (inUl) { result.push('</ul>'); inUl = false; }
      result.push(`<p>${line}</p>`);
    }
  }
  if (inUl) result.push('</ul>');

  return result
    .join('\n')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>');
};

interface ImageInputProps {
  value?: string;
  onChange?: (val: string) => void;
}

const ImageInput: React.FC<ImageInputProps> = ({ value = '', onChange }) => {
  const [tab, setTab] = useState<'url' | 'upload'>(
    value && !value.startsWith('data:') ? 'url' : 'upload'
  );
  const [fileList, setFileList] = useState<UploadFile[]>(
    value && value.startsWith('data:')
      ? [{ uid: '-1', name: 'image', status: 'done', url: value }]
      : []
  );
  const [urlInput, setUrlInput] = useState(
    value && !value.startsWith('data:') ? value : ''
  );

  useEffect(() => {
    if (!value) {
      setFileList([]);
      setUrlInput('');
    } else if (value.startsWith('data:')) {
      setTab('upload');
      setFileList([{ uid: '-1', name: 'image', status: 'done', url: value }]);
      setUrlInput('');
    } else {
      setTab('url');
      setUrlInput(value);
      setFileList([]);
    }
  }, [value]);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setUrlInput(v);
    onChange?.(v);
  };

  const handleUpload = (file: RcFile) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setFileList([{ uid: file.uid, name: file.name, status: 'done', url: base64 }]);
      onChange?.(base64);
    };
    reader.readAsDataURL(file);
    return false;
  };

  const handleRemove = () => {
    setFileList([]);
    onChange?.('');
  };

  return (
    <div>
      <Tabs
        activeKey={tab}
        size="small"
        onChange={(k) => {
          setTab(k as 'url' | 'upload');
          setFileList([]);
          setUrlInput('');
          onChange?.('');
        }}
      >
        <Tabs.TabPane key="url" tab={<span><LinkOutlined /> Nhập URL</span>}>
          <div>
            <Input
              placeholder="https://example.com/image.jpg"
              value={urlInput}
              onChange={handleUrlChange}
              allowClear
            />
            {urlInput && (
              <img
                src={urlInput}
                alt="preview"
                onError={(e) => (e.currentTarget.style.display = 'none')}
                onLoad={(e) => (e.currentTarget.style.display = 'block')}
                style={{ marginTop: 8, maxHeight: 120, borderRadius: 8, display: 'none' }}
              />
            )}
          </div>
        </Tabs.TabPane>
        <Tabs.TabPane key="upload" tab={<span><UploadOutlined /> Tải lên</span>}>
          <Upload
            listType="picture-card"
            fileList={fileList}
            maxCount={1}
            accept="image/*"
            beforeUpload={handleUpload}
            onRemove={handleRemove}
          >
            {fileList.length === 0 && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Chọn ảnh</div>
              </div>
            )}
          </Upload>
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

const { TextArea } = Input;
const PAGE_SIZE = 9;

type View = 'list' | 'detail' | 'about';

interface AboutInfo {
  name: string;
  title: string;
  bio: string;
  skills: string;
  github: string;
  linkedin: string;
  twitter: string;
  avatar: string;
}

const ABOUT_KEY = 'BLOG_ABOUT';

const defaultAbout: AboutInfo = {
  name: 'Nguyễn Văn A',
  title: 'Full-stack Developer & Writer',
  bio: 'Tôi là lập trình viên đam mê công nghệ, thích chia sẻ kiến thức qua các bài blog.',
  skills: 'React, TypeScript, Node.js, PostgreSQL',
  github: '#',
  linkedin: '#',
  twitter: '#',
  avatar: '',
};

const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [search, setSearch] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const [filterTag, setFilterTag] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [view, setView] = useState<View>('list');
  const [detailPost, setDetailPost] = useState<Post | null>(null);
  const [previewImage, setPreviewImage] = useState<string>('');

  const [postModalVisible, setPostModalVisible] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [form] = Form.useForm();

  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatus, setAdminStatus] = useState<string>('');

  const [tagModalVisible, setTagModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [tagForm] = Form.useForm();

  const [about, setAbout] = useState<AboutInfo>(() => {
    try {
      return JSON.parse(localStorage.getItem(ABOUT_KEY) || 'null') || defaultAbout;
    } catch {
      return defaultAbout;
    }
  });
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [aboutForm] = Form.useForm();

  useEffect(() => {
    setPosts(loadLS(BLOG_KEYS.POST));
    setTags(loadLS(BLOG_KEYS.TAG));
  }, []);

  useEffect(() => saveLS(BLOG_KEYS.POST, posts), [posts]);
  useEffect(() => saveLS(BLOG_KEYS.TAG, tags), [tags]);

  const saveAbout = (data: AboutInfo) => {
    setAbout(data);
    localStorage.setItem(ABOUT_KEY, JSON.stringify(data));
  };

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const publishedPosts = useMemo(() => posts.filter((p) => p.status === 'Đã đăng'), [posts]);

  const filteredPublished = useMemo(() => {
    return publishedPosts.filter((p) => {
      const okSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        (p.summary ?? '').toLowerCase().includes(search.toLowerCase());
      const okTag = filterTag ? (p.tags ?? []).includes(filterTag) : true;
      return okSearch && okTag;
    });
  }, [publishedPosts, search, filterTag]);

  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPublished.slice(start, start + PAGE_SIZE);
  }, [filteredPublished, currentPage]);

  const totalPages = Math.ceil(filteredPublished.length / PAGE_SIZE) || 1;

  const filteredAdminPosts = useMemo(() => {
    return posts.filter((p) => {
      const okSearch = p.title.toLowerCase().includes(adminSearch.toLowerCase());
      const okStatus = adminStatus ? p.status === adminStatus : true;
      return okSearch && okStatus;
    });
  }, [posts, adminSearch, adminStatus]);

  const openDetail = useCallback((post: Post) => {
    setPosts((s) =>
      s.map((p) => (p.id === post.id ? { ...p, views: p.views + 1 } : p))
    );
    setDetailPost((prev) =>
      prev?.id === post.id ? { ...prev, views: prev.views + 1 } : { ...post, views: post.views + 1 }
    );
    setView('detail');
  }, []);

  const relatedPosts = useMemo(() => {
    if (!detailPost) return [];
    return posts
      .filter((p) => p.id !== detailPost.id && p.status === 'Đã đăng' && (p.tags ?? []).some((t) => (detailPost.tags ?? []).includes(t)))
      .slice(0, 3);
  }, [detailPost?.id, detailPost?.tags, posts]);

  const openPostModal = (post: Post | null) => {
    setEditing(post);
    if (post) {
      form.setFieldsValue({ ...post });
    } else {
      form.resetFields();
    }
    setPostModalVisible(true);
  };

  const submit = () => {
    form.validateFields().then((values) => {
      const postData = {
        ...values,
        thumbnail: values.thumbnail ?? '',
        tags: values.tags ?? [],
      };
      if (editing) {
        setPosts((s) =>
          s.map((p) =>
            p.id === editing.id ? { ...p, ...postData, slug: slugify(values.title) } : p
          )
        );
        message.success('Cập nhật thành công');
      } else {
        const newPost: Post = {
          id: Date.now(),
          ...postData,
          slug: slugify(values.title),
          createdAt: Date.now(),
          views: 0,
        };
        setPosts((s) => [newPost, ...s]);
        message.success('Thêm bài viết thành công');
      }
      setPostModalVisible(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const delPost = (id: number) => {
    setPosts((s) => s.filter((p) => p.id !== id));
    message.success('Đã xóa bài viết');
  };

  const openTagModal = (tag: Tag | null) => {
    setEditingTag(tag);
    if (tag) tagForm.setFieldsValue(tag);
    else tagForm.resetFields();
    setTagModalVisible(true);
  };

  const submitTag = () => {
    tagForm.validateFields().then((values) => {
      if (editingTag) {
        setTags((s) => s.map((t) => (t.id === editingTag.id ? { ...t, ...values } : t)));
        message.success('Cập nhật thẻ thành công');
      } else {
        setTags((s) => [...s, { id: Date.now(), ...values }]);
        message.success('Thêm thẻ thành công');
      }
      setTagModalVisible(false);
      setEditingTag(null);
      tagForm.resetFields();
    });
  };

  const deleteTag = (id: number) => {
    setTags((s) => s.filter((t) => t.id !== id));
    setPosts((s) =>
      s.map((p) => ({ ...p, tags: (p.tags ?? []).filter((tid) => tid !== id) }))
    );
    message.success('Đã xóa thẻ');
  };

  const columns = [
    { title: 'Tiêu đề', dataIndex: 'title' },
    { title: 'Trạng thái', dataIndex: 'status' },
    { title: 'Lượt xem', dataIndex: 'views' },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      render: (v: number) => new Date(v).toLocaleDateString('vi-VN'),
    },
    {
      title: 'Tags',
      render: (_: any, r: Post) =>
        (r.tags ?? []).map((t) => {
          const tag = tags.find((x) => x.id === t);
          return <AntTag key={t}>{tag?.name}</AntTag>;
        }),
    },
    {
      title: 'Hành động',
      render: (_: any, r: Post) => (
        <>
          <Button size="small" onClick={() => openDetail(r)}>Xem</Button>
          <Button size="small" style={{ marginLeft: 8 }} onClick={() => openPostModal(r)}>Sửa</Button>
          <Popconfirm title="Xóa bài viết này?" onConfirm={() => delPost(r.id)}>
            <Button danger size="small" style={{ marginLeft: 8 }}>Xóa</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const tagColumns = [
    { title: 'Tên thẻ', dataIndex: 'name' },
    {
      title: 'Số bài viết',
      render: (_: any, r: Tag) => posts.filter((p) => (p.tags ?? []).includes(r.id)).length,
    },
    {
      title: 'Hành động',
      render: (_: any, r: Tag) => (
        <>
          <Button size="small" onClick={() => openTagModal(r)}>Sửa</Button>
          <Popconfirm title="Xóa thẻ này?" onConfirm={() => deleteTag(r.id)}>
            <Button danger size="small" style={{ marginLeft: 8 }}>Xóa</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  if (view === 'detail') {
    if (!detailPost) return null;
    return (
      <div style={{ padding: '32px 40px', maxWidth: 820, margin: '0 auto', background: '#fff' }}>
        <Button onClick={() => setView('list')} style={{ marginBottom: 24 }}>
          ← Quay lại danh sách
        </Button>

        {detailPost.thumbnail && (
          <>
            <img
              src={detailPost.thumbnail}
              alt={detailPost.title}
              onClick={() => setPreviewImage(detailPost.thumbnail)}
              style={{
                width: '100%', borderRadius: 20, marginBottom: 32,
                cursor: 'zoom-in', boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
              }}
            />
            <Modal
              visible={!!previewImage}
              footer={null}
              onCancel={() => setPreviewImage('')}
              centered
              width="90vw"
              bodyStyle={{ padding: 0 }}
            >
              <img src={previewImage} style={{ width: '100%', maxHeight: '85vh', objectFit: 'contain' }} alt="preview" />
            </Modal>
          </>
        )}

        <h1 style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.3, marginBottom: 16 }}>{detailPost.title}</h1>

        <div style={{ marginBottom: 24 }}>
          {(detailPost.tags ?? []).map((tid) => {
            const tag = tags.find((t) => t.id === tid);
            return tag ? <AntTag key={tid} color="blue" style={{ marginRight: 8, fontSize: 14 }}>{tag.name}</AntTag> : null;
          })}
        </div>

        {detailPost.summary && (
          <div
            style={{
              background: '#f8fafc', padding: '20px 24px',
              borderLeft: '6px solid #1677ff', borderRadius: 12,
              marginBottom: 40, fontSize: 17, color: '#374151',
            }}
          >
            {detailPost.summary}
          </div>
        )}

        <div
          style={{ lineHeight: 1.9, fontSize: 18, color: '#1f2937', marginBottom: 48 }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(detailPost.content || '') }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '24px 0', borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', marginBottom: 48 }}>
          {about.avatar ? (
            <img
              src={about.avatar}
              alt={about.name}
              style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <div
              style={{
                width: 52, height: 52, borderRadius: '50%', background: '#e6f4ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, fontWeight: 700, color: '#1677ff', flexShrink: 0,
              }}
            >
              {about.name.charAt(0)}
            </div>
          )}
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{about.name}</div>
            <div style={{ color: '#888', fontSize: 14 }}>
              {new Date(detailPost.createdAt).toLocaleDateString('vi-VN', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
              &nbsp;·&nbsp; 👁 {detailPost.views} lượt xem
            </div>
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <div>
            <h3 style={{ fontSize: 20, marginBottom: 20 }}>Bài viết liên quan</h3>
            <Row gutter={24}>
              {relatedPosts.map((p) => (
                <Col span={8} key={p.id}>
                  <Card hoverable onClick={() => openDetail(p)} style={{ borderRadius: 16 }}>
                    {p.thumbnail && (
                      <img src={p.thumbnail} style={{ height: 140, objectFit: 'cover', borderTopLeftRadius: 16, borderTopRightRadius: 16 }} />
                    )}
                    <Card.Meta title={p.title} style={{ padding: 16 }} />
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </div>
    );
  }

  if (view === 'about') {
    const skillList = about.skills.split(',').map((s) => s.trim()).filter(Boolean);
    return (
      <div style={{ padding: '40px 48px', minHeight: '100vh', background: '#f0f4f8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Button onClick={() => setView('list')}>← Quay lại</Button>
          <Button type="primary" onClick={() => {
            aboutForm.setFieldsValue(about);
            setAboutModalVisible(true);
          }}>
            Chỉnh sửa
          </Button>
        </div>

        <div style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0050b3 100%)', borderRadius: 24, padding: '48px 40px', marginBottom: 32, display: 'flex', gap: 40, alignItems: 'center' }}>
          <div style={{ flexShrink: 0 }}>
            {about.avatar ? (
              <img src={about.avatar} alt="avatar" style={{ width: 140, height: 140, borderRadius: '50%', objectFit: 'cover', border: '4px solid rgba(255,255,255,0.4)' }} />
            ) : (
              <div style={{ width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 700, color: '#fff' }}>
                {about.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', margin: 0 }}>{about.name}</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8, fontSize: 18 }}>{about.title}</p>
            <div style={{ display: 'flex', gap: 16, marginTop: 20 }}>
              {about.github && <a href={about.github} target="_blank" rel="noreferrer" style={{ color: '#fff', background: 'rgba(255,255,255,0.2)', padding: '6px 18px', borderRadius: 20, textDecoration: 'none', fontWeight: 500 }}>GitHub</a>}
              {about.linkedin && <a href={about.linkedin} target="_blank" rel="noreferrer" style={{ color: '#fff', background: 'rgba(255,255,255,0.2)', padding: '6px 18px', borderRadius: 20, textDecoration: 'none', fontWeight: 500 }}>LinkedIn</a>}
              {about.twitter && <a href={about.twitter} target="_blank" rel="noreferrer" style={{ color: '#fff', background: 'rgba(255,255,255,0.2)', padding: '6px 18px', borderRadius: 20, textDecoration: 'none', fontWeight: 500 }}>Twitter</a>}
            </div>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} md={14}>
            <Card style={{ borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.06)', height: '100%' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1677ff', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Giới thiệu</h3>
              <p style={{ fontSize: 16, lineHeight: 1.9, color: '#374151', margin: 0 }}>{about.bio}</p>
            </Card>
          </Col>
          <Col xs={24} md={10}>
            <Card style={{ borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.06)', height: '100%' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1677ff', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Kỹ năng</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {skillList.map((s) => (
                  <AntTag key={s} color="blue" style={{ borderRadius: 9999, padding: '6px 16px', fontSize: 14 }}>{s}</AntTag>
                ))}
              </div>
            </Card>
          </Col>
        </Row>

        <Modal
          visible={aboutModalVisible}
          title="Chỉnh sửa thông tin giới thiệu"
          onCancel={() => setAboutModalVisible(false)}
          onOk={() => {
            aboutForm.validateFields().then((values) => {
              saveAbout(values as AboutInfo);
              setAboutModalVisible(false);
              message.success('Đã cập nhật thông tin');
            });
          }}
          width={560}
        >
          <Form form={aboutForm} layout="vertical">
            <Form.Item name="avatar" label="Ảnh đại diện">
              <ImageInput />
            </Form.Item>
            <Form.Item name="name" label="Họ tên" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="title" label="Chức danh">
              <Input />
            </Form.Item>
            <Form.Item name="bio" label="Giới thiệu">
              <TextArea rows={4} />
            </Form.Item>
            <Form.Item name="skills" label="Kỹ năng (phân cách bằng dấu phẩy)">
              <Input />
            </Form.Item>
            <Form.Item name="github" label="GitHub">
              <Input />
            </Form.Item>
            <Form.Item name="linkedin" label="LinkedIn">
              <Input />
            </Form.Item>
            <Form.Item name="twitter" label="Twitter">
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px 40px', background: '#f8f9fa', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#111827' }}>Blog Cá Nhân</h1>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button size="large" onClick={() => setView('list')} type={(view as string) === 'list' ? 'primary' : 'default'}>Trang chủ</Button>
            <Button size="large" onClick={() => setView('about')} type={(view as string) === 'about' ? 'primary' : 'default'}>Giới thiệu</Button>
          </div>
        </div>

        <Input.Search
          placeholder="🔍 Tìm kiếm bài viết..."
          value={searchVal}
          onChange={(e) => {
            const val = e.target.value;
            setSearchVal(val);
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
            debounceTimer.current = setTimeout(() => {
              setSearch(val);
              setCurrentPage(1);
            }, 300);
          }}
          onSearch={(val) => {
            setSearchVal(val);
            setSearch(val);
            setCurrentPage(1);
          }}
          style={{ height: 52, borderRadius: 12, fontSize: 17, marginBottom: 24 }}
          allowClear
          enterButton
        />

        <div style={{ marginBottom: 32 }}>
          <AntTag
            color={filterTag === null ? 'blue' : ''}
            onClick={() => { setFilterTag(null); setCurrentPage(1); }}
            style={{ cursor: 'pointer', marginRight: 8, padding: '6px 16px' }}
          >
            Tất cả
          </AntTag>
          {tags.map((t) => {
            const cnt = posts.filter((p) => (p.tags ?? []).includes(t.id) && p.status === 'Đã đăng').length;
            return (
              <AntTag
                key={t.id}
                color={filterTag === t.id ? 'blue' : ''}
                onClick={() => { setFilterTag(t.id); setCurrentPage(1); }}
                style={{ cursor: 'pointer', marginRight: 8, padding: '6px 16px' }}
              >
                {t.name} ({cnt})
              </AntTag>
            );
          })}
        </div>

        {paginatedPosts.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#6b7280', fontSize: 16 }}>
            {search || filterTag ? 'Không tìm thấy bài viết phù hợp.' : 'Chưa có bài viết nào được đăng.'}
          </div>
        )}
        <Row gutter={[28, 28]}>
          {paginatedPosts.map((p) => (
            <Col xs={24} md={12} lg={8} key={p.id}>
              <Card
                hoverable
                style={{ borderRadius: 20, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', transition: 'all 0.3s' }}
                cover={p.thumbnail ? <img src={p.thumbnail} style={{ height: 220, objectFit: 'cover' }} /> : undefined}
              >
                <Card.Meta
                  title={<div style={{ fontSize: 19, fontWeight: 600 }}>{p.title}</div>}
                  description={
                    <>
                      <p style={{ color: '#4b5563', fontSize: 15, marginBottom: 16, lineHeight: 1.5 }}>{p.summary}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: 13 }}>
                        {new Date(p.createdAt).toLocaleDateString('vi-VN')} • 👁 {p.views}
                      </div>
                      <div style={{ marginTop: 12, fontWeight: 500 }}>{about.name}</div>
                      <div style={{ marginTop: 16 }}>
                        {(p.tags ?? []).map((tid) => {
                          const tag = tags.find((x) => x.id === tid);
                          return tag ? <AntTag key={tid}>{tag.name}</AntTag> : null;
                        })}
                      </div>
                    </>
                  }
                />
                <Button type="primary" block style={{ marginTop: 20, height: 46, borderRadius: 12 }} onClick={() => openDetail(p)}>
                  Đọc bài viết →
                </Button>
              </Card>
            </Col>
          ))}
        </Row>

        {totalPages > 1 && (
          <div style={{ textAlign: 'center', marginTop: 48, display: 'flex', gap: 8, justifyContent: 'center' }}>
            <Button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>&lt;</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button key={p} type={p === currentPage ? 'primary' : 'default'} onClick={() => setCurrentPage(p)}>{p}</Button>
            ))}
            <Button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>&gt;</Button>
          </div>
        )}

        <h2 style={{ margin: '80px 0 24px', fontSize: 24, fontWeight: 600 }}>Quản trị nội dung</h2>

        <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openPostModal(null)}>Thêm bài viết</Button>
          <Input placeholder="Tìm theo tiêu đề..." style={{ width: 260 }} onChange={(e) => setAdminSearch(e.target.value)} />
          <Select placeholder="Trạng thái" style={{ width: 180 }} allowClear onChange={(v) => setAdminStatus(v ?? '')}>
            <Select.Option value="Nháp">Nháp</Select.Option>
            <Select.Option value="Đã đăng">Đã đăng</Select.Option>
          </Select>
        </div>

        <Table columns={columns} dataSource={filteredAdminPosts} rowKey="id" />

        <h3 style={{ margin: '60px 0 16px', fontSize: 20 }}>Quản lý thẻ</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openTagModal(null)} style={{ marginBottom: 16 }}>+ Thêm thẻ</Button>
        <Table columns={tagColumns} dataSource={tags} rowKey="id" pagination={false} />

        <Modal
          visible={postModalVisible}
          title={editing ? 'Sửa bài viết' : 'Thêm bài viết'}
          onCancel={() => { setPostModalVisible(false); setEditing(null); form.resetFields(); }}
          onOk={submit}
          width={700}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
              <Input onChange={(e) => { if (!editing) form.setFieldsValue({ slug: slugify(e.target.value) }); }} />
            </Form.Item>
            <Form.Item name="slug" label="Slug">
              <Input />
            </Form.Item>
            <Form.Item name="summary" label="Tóm tắt">
              <Input />
            </Form.Item>
            <Form.Item name="thumbnail" label="Ảnh đại diện">
              <ImageInput />
            </Form.Item>
            <Form.Item name="content" label="Nội dung (Markdown)">
              <TextArea rows={6} />
            </Form.Item>
            <Form.Item name="tags" label="Thẻ">
              <Select mode="multiple">
                {tags.map((t) => <Select.Option key={t.id} value={t.id}>{t.name}</Select.Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="status" label="Trạng thái">
              <Select>
                <Select.Option value="Nháp">Nháp</Select.Option>
                <Select.Option value="Đã đăng">Đã đăng</Select.Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          visible={tagModalVisible}
          title={editingTag ? 'Sửa thẻ' : 'Thêm thẻ'}
          onCancel={() => { setTagModalVisible(false); setEditingTag(null); }}
          onOk={submitTag}
        >
          <Form form={tagForm} layout="vertical">
            <Form.Item name="name" label="Tên thẻ" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default BlogPage;