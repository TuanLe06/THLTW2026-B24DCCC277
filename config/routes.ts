import component from "@/locales/en-US/component";

export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},
	{
		path: '/bai1',
		name:'bài tập 1',
		icon:'ShopOutlined',
		component: './bai1',
	},
	{
		path: '/bai2',
		name:"Bài tập 2",
		icon:'ShopOutlined',
		component:'./bai2',
	},
	{
		path:'/RandomNumber',
		name: "RandomNumber",
		icon: 'DollarOutlined',
		component: './RandomNumber'
	},
	{
		path:'quanlytiendo',
		name: "Quản lý tiến độ",
		icon:'SolutionOutlined',
		component: './Quanlytiendo'
	},
	{
		path:'oantuti',
		name:"Oẳn Tù Tì",
		icon:'FireOutlined',
		component:'./OanTuTi'
	},
	{
		path:'quanlidethi',
		name:"Quản lí đề thi",
		icon:'FileTextOutlined',
		component:'./QuanLiDeThi'
	},

	{
		path:'dichvu',
		name:"Dịch vụ",
		icon:'SettingOutlined',
		component:'./DichVu'
	},
	{
		path:'quanlivanbang',
		name:"Quản lí văn bằng",
		icon:'FileDoneOutlined',
		component:'./QuanLiVanBang'
	},
	
	{
		path: 'quanliclb',
		name: "Quản lí CLB",
		icon: 'TeamOutlined',
		component: './QuanLiCLB'
	},
	{
		path:'quanlidulich',
		name:"Quản lí du lịch",
		icon:'CarOutlined',
		component:'./QuanLiDuLich'
	},
	{
		path: 'quanlikhoahoc',
		name:"Quản lí khóa học",
		icon:'BookOutlined',
		component:'./QuanLiKhoaHoc'
	},
	{
		path: 'blogcanhan',
		name:"Blog cá nhân",
		icon:'ReadOutlined',
		component:'./BlogCaNhan'
	},
	{
		path:'theodoisuckhoe',
		name:"Theo dõi sức khỏe",
		icon:'HeartOutlined',
		component:'./TheoDoiSucKhoe'
	},
	{
		path:'toduweb',
		name:"Todo Web",
		icon:'CheckOutlined',
		component:'./TodoWeb'
	},
	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
