<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Element_Plus-2.9-409EFF?logo=element&logoColor=white" alt="Element Plus">
  <img src="https://img.shields.io/badge/ECharts-5.6-AA344D?logo=apacheecharts&logoColor=white" alt="ECharts">
  <img src="https://img.shields.io/badge/Node.js-Express-000000?logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/SQLite-better–sqlite3-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/license-CC_BY–NC_4.0-lightgrey" alt="License">
</p>

# 乡村治理系统 / 農村ガバナンスシステム / Rural Governance System

---

## 中文

基于 Vue 3 + Express + SQLite 的全栈乡村治理管理系统，旨在为基层乡村治理提供数字化解决方案。开箱即用，内置示例数据，可作为毕设、课程设计或实际项目的基础框架。

### 快速体验

```bash
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System

# 安装依赖
npm install
cd server && npm install && cd ..

# 一键启动（需要两个终端）
node server/index.js          # 终端1：后端 (端口 3001)
npm run dev                   # 终端2：前端开发服务器
```

| 账号类型 | 用户名 | 密码 |
|----------|--------|------|
| 管理员 | `admin` | `admin123` |
| 普通用户 | `user` | `user123` |

### 功能模块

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

### 技术栈

**前端**
- Vue 3 (Composition API)
- TypeScript
- Vite
- Vue Router 4
- Pinia (状态管理)
- ECharts (图表)
- Element Plus (UI 组件库)

**后端**
- Node.js
- Express
- better-sqlite3
- Multer (文件上传)
- XLSX (Excel 解析)

### 项目结构

```
rural-governance/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── server/
│   ├── index.js          # Express API 路由 (703行，涵盖所有 CRUD)
│   ├── database.js       # SQLite 数据库初始化与种子数据
│   ├── check_db.js       # 数据库检查工具
│   └── package.json
└── src/
    ├── main.ts
    ├── App.vue
    ├── router/
    ├── stores/
    ├── views/            # 12个主页面 + 8个民政子页面 + 4个党建子页面
    ├── components/
    ├── utils/
    ├── types/
    └── styles/
```

### API 接口概览

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/login` | POST | 用户登录 |
| `/api/dashboard/stats` | GET | 数据看板统计 |
| `/api/residents` | GET/POST/PUT/DELETE | 居民 CRUD |
| `/api/residents/export` | GET | 居民数据导出 |
| `/api/residents/import` | POST | Excel 批量导入 |
| `/api/party-members` | GET/POST/PUT/DELETE | 党员管理 |
| `/api/party-dues` | GET/POST/PUT | 党费管理 |
| `/api/party-meetings` | GET/POST/PUT/DELETE | 党建会议 |
| `/api/civil-services` | GET/POST/PUT/DELETE | 民政服务 |
| `/api/finance-records` | GET/POST/PUT/DELETE | 收支管理 |
| `/api/collective-assets` | GET/POST/PUT/DELETE | 集体资产 |
| `/api/todos` | GET/POST/PUT/DELETE | 待办事项 |
| `/api/disputes` | GET/POST/PUT/DELETE | 矛盾纠纷 |
| `/api/mediations` | GET/POST/PUT/DELETE | 纠纷调解 |
| `/api/farmlands` | GET/POST/PUT/DELETE | 农田信息 |
| `/api/building-apps` | GET/POST/PUT | 建房审批 |
| `/api/grids` | GET/POST/PUT/DELETE | 网格管理 |
| `/api/key-persons` | GET/POST/PUT/DELETE | 重点人员 |
| `/api/safety-checks` | GET/POST/PUT/DELETE | 安全检查 |
| `/api/petitions` | GET/POST/PUT | 信访管理 |
| `/api/appeals` | GET/POST/PUT | 诉求管理 |
| `/api/users` | GET/POST/PUT/DELETE | 用户管理 |
| `/api/operation-logs` | GET | 操作日志 |

> 更多 API 细节请查看 `server/index.js`

### 构建部署

```bash
npm run build                # 生产构建
node server/index.js         # 后端同时托管静态文件，单端口运行
```

构建产物在 `dist/` 目录，可直接部署到 Nginx / Apache 等服务。项目根目录已附带 `.htaccess` 和 `nginx.htaccess` 示例配置。

---

## 日本語

Vue 3 + Express + SQLite によるフルスタックの農村ガバナンス管理システム。基層の農村ガバナンスにデジタルソリューションを提供します。すぐに使えるサンプルデータ内蔵で、卒業研究やコース設計の基盤としても最適です。

### クイックスタート

```bash
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System
npm install
cd server && npm install && cd ..
node server/index.js    # ターミナル1：バックエンド (ポート 3001)
npm run dev             # ターミナル2：フロントエンド開発サーバー
```

| アカウント | ユーザー名 | パスワード |
|------------|------------|------------|
| 管理者 | `admin` | `admin123` |
| 一般ユーザー | `user` | `user123` |

### 機能モジュール

| モジュール | 機能 |
|------|------|
| 📊 ダッシュボード | 人口統計、党建概要、財務概要などのデータ可視化 |
| 👥 住民管理 | 住民情報のCRUD、複数条件フィルター、一括インポート/エクスポート |
| 🏛️ 党建管理 | 党員情報、党費徴収、党建会議、党建概要 |
| 🛡️ 民政サービス | 低保、五保、障害者、退役軍人、医療保険などの管理 |
| 🏘️ 村務管理 | 未処理事項、紛争調停 |
| 🏗️ 村建設管理 | 農地情報、建築許可 |
| 💰 財務管理 | 収支記録、集団資産管理 |
| 🔐 総合治安 | グリッド管理、重点人員、安全検査、信访管理 |
| ⚙️ システム管理 | ユーザー管理、操作ログ |
| 📥 データインポート | Excel一括インポート |

### 技術スタック

**フロントエンド**
- Vue 3 (Composition API)
- TypeScript
- Vite
- Vue Router 4
- Pinia (状態管理)
- ECharts (チャート)
- Element Plus (UI コンポーネントライブラリ)

**バックエンド**
- Node.js
- Express
- better-sqlite3
- Multer (ファイルアップロード)
- XLSX (Excel解析)

---

## English

A full-stack rural governance management system built with Vue 3 + Express + SQLite, providing digital solutions for grassroots rural governance. Ready to use with built-in demo data — ideal for graduation projects, coursework, or as a foundation for real-world applications.

### Quick Start

```bash
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System
npm install
cd server && npm install && cd ..
node server/index.js    # Terminal 1: Backend (port 3001)
npm run dev             # Terminal 2: Frontend dev server
```

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Regular User | `user` | `user123` |

### Features

| Module | Functionality |
|------|------|
| 📊 Dashboard | Demographics, party building overview, financial overview |
| 👥 Residents | Resident CRUD, multi-condition filtering, batch import/export |
| 🏛️ Party Building | Party member info, dues collection, meetings, overview |
| 🛡️ Civil Services | Subsistence allowance, five-guarantees, disability, veterans, medical insurance |
| 🏘️ Village Affairs | To-do items, dispute mediation |
| 🏗️ Construction | Farmland info, building permits |
| 💰 Finance | Income/expense records, collective asset management |
| 🔐 Public Security | Grid management, key personnel, safety inspections, petition management |
| ⚙️ System | User management, operation logs |
| 📥 Data Import | Batch Excel import for resident data |

### Tech Stack

**Frontend**
- Vue 3 (Composition API)
- TypeScript
- Vite
- Vue Router 4
- Pinia (state management)
- ECharts (charts)
- Element Plus (UI component library)

**Backend**
- Node.js
- Express
- better-sqlite3
- Multer (file upload)
- XLSX (Excel parsing)

### Project Structure

```
rural-governance/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── server/
│   ├── index.js          # Express API routes (703 lines, all CRUD)
│   ├── database.js       # SQLite schema & seed data
│   ├── check_db.js       # Database inspection utility
│   └── package.json
└── src/
    ├── main.ts
    ├── App.vue
    ├── router/
    ├── stores/
    ├── views/            # 12 main views + 8 civil sub-views + 4 party sub-views
    ├── components/
    ├── utils/
    ├── types/
    └── styles/
```

### API Overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/login` | POST | User login |
| `/api/dashboard/stats` | GET | Dashboard statistics |
| `/api/residents` | GET/POST/PUT/DELETE | Resident CRUD |
| `/api/residents/export` | GET | Export resident data |
| `/api/residents/import` | POST | Batch Excel import |
| `/api/party-members` | GET/POST/PUT/DELETE | Party member management |
| `/api/party-dues` | GET/POST/PUT | Party dues |
| `/api/party-meetings` | GET/POST/PUT/DELETE | Party meetings |
| `/api/civil-services` | GET/POST/PUT/DELETE | Civil services |
| `/api/finance-records` | GET/POST/PUT/DELETE | Finance records |
| `/api/collective-assets` | GET/POST/PUT/DELETE | Collective assets |
| `/api/todos` | GET/POST/PUT/DELETE | To-do items |
| `/api/disputes` | GET/POST/PUT/DELETE | Disputes |
| `/api/mediations` | GET/POST/PUT/DELETE | Mediations |
| `/api/farmlands` | GET/POST/PUT/DELETE | Farmland info |
| `/api/building-apps` | GET/POST/PUT | Building applications |
| `/api/grids` | GET/POST/PUT/DELETE | Grid management |
| `/api/key-persons` | GET/POST/PUT/DELETE | Key persons |
| `/api/safety-checks` | GET/POST/PUT/DELETE | Safety checks |
| `/api/petitions` | GET/POST/PUT | Petitions |
| `/api/appeals` | GET/POST/PUT | Appeals |
| `/api/users` | GET/POST/PUT/DELETE | User management |
| `/api/operation-logs` | GET | Operation logs |

> See `server/index.js` for full API implementation.

### Production Build

```bash
npm run build               # Build frontend
node server/index.js        # Single server serving both API and static files
```

Output is in `dist/`. Ready to deploy to Nginx / Apache. Sample `.htaccess` and `nginx.htaccess` configs are included.

---

## 许可证 / ライセンス / License

本项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh) 许可协议。

本プロジェクトは [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) ライセンスの下で提供されています。

This project is licensed under the [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) license.

您可以自由共享和演绎本作品，但必须署名且**不得用于商业目的**。

自由に共有·改変できますが、帰属表示が必要であり、**商業目的での使用は禁止**されています。

You are free to share and adapt, but must give attribution and **may not use for commercial purposes**.

---

<p align="center">
  <sub>如果这个项目对你有帮助，请给一个 ⭐ Star 支持一下！</sub>
  <br>
  <sub>このプロジェクトが役に立ったら、⭐ スターをお願いします！</sub>
  <br>
  <sub>If this project helps you, please give it a ⭐ Star!</sub>
</p>

Copyright © 2026 烟雨宇云