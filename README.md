# 乡村治理系统 (Rural Governance System)

基于 Vue 3 + Express + SQLite 的全栈乡村治理管理系统，旨在为基层乡村治理提供数字化解决方案。

## 功能模块

| 模块 | 功能 |
|------|------|
| 📊 数据看板 | 人口统计、党建概览、财务概览等数据可视化 |
| 👥 居民管理 | 居民信息 CRUD、多条件筛选、批量导入导出 |
| 🏛️ 党建管理 | 党员信息、党费收缴、党建会议、党建概览 |
| 🛡️ 民政服务 | 低保、五保、残疾、退役军人、医保等管理 |
| 🏘️ 村务管理 | 待办事项、矛盾纠纷调解 |
| 🏗️ 村建管理 | 农田信息、建房审批 |
| 💰 财务管理 | 收支记录、集体资产管理 |
| 🔐 综治安全 | 网格管理、重点人员、安全检查、信访管理 |
| ⚙️ 系统管理 | 用户管理、操作日志 |
| 📥 数据导入 | Excel 批量导入居民数据 |

## 技术栈

### 前端
- Vue 3 (Composition API)
- TypeScript
- Vite
- Vue Router 4
- Pinia (状态管理)
- ECharts (图表)

### 后端
- Node.js
- Express
- better-sqlite3
- Multer (文件上传)
- XLSX (Excel 解析)

## 本地开发

### 环境要求
- Node.js >= 16
- npm >= 7

### 安装与启动

```bash
# 克隆仓库
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System

# 安装前端依赖
npm install

# 安装后端依赖
cd server
npm install
cd ..

# 启动后端服务 (端口 3001)
node server/index.js

# 启动前端开发服务
npm run dev
```

### 构建生产版本

```bash
npm run build
```

生产构建产物输出到 `dist/` 目录，由 Express 后端直接托管。

## 项目结构

```
rural-governance/
├── index.html              # 入口 HTML
├── package.json            # 前端依赖
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── server/                 # 后端服务
│   ├── index.js            # Express 主入口
│   ├── database.js         # SQLite 数据库初始化 & 种子数据
│   ├── check_db.js         # 数据库检查工具
│   └── package.json        # 后端依赖
└── src/                    # 前端源码
    ├── main.ts             # 应用入口
    ├── App.vue             # 根组件
    ├── router/             # 路由配置
    ├── stores/             # Pinia 状态管理
    ├── views/              # 页面组件
    ├── components/         # 公共组件
    ├── utils/              # 工具函数
    ├── types/              # TypeScript 类型定义
    └── styles/             # 全局样式
```

## 许可证

本项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh) 许可协议。

您可以自由地共享和演绎本作品，但必须署名并**不得用于商业目的**。

Copyright © 2026 烟雨宇云