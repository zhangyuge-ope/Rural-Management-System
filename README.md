# 乡村治理系统 / 農村ガバナンスシステム / Rural Governance System

---

## 中文

基于 Vue 3 + Express + SQLite 的全栈乡村治理管理系统，旨在为基层乡村治理提供数字化解决方案。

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

**后端**
- Node.js
- Express
- better-sqlite3
- Multer (文件上传)
- XLSX (Excel 解析)

### 本地开发

**环境要求：** Node.js >= 16 / npm >= 7

```bash
# 克隆仓库
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System

# 安装前端依赖
npm install

# 安装后端依赖
cd server && npm install && cd ..

# 启动后端服务 (端口 3001)
node server/index.js

# 启动前端开发服务
npm run dev
```

```bash
# 构建生产版本
npm run build
```

### 项目结构

```
rural-governance/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── server/
│   ├── index.js
│   ├── database.js
│   ├── check_db.js
│   └── package.json
└── src/
    ├── main.ts
    ├── App.vue
    ├── router/
    ├── stores/
    ├── views/
    ├── components/
    ├── utils/
    ├── types/
    └── styles/
```

---

## 日本語

Vue 3 + Express + SQLite によるフルスタックの農村ガバナンス管理システム。基層の農村ガバナンスにデジタルソリューションを提供します。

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

**バックエンド**
- Node.js
- Express
- better-sqlite3
- Multer (ファイルアップロード)
- XLSX (Excel解析)

### ローカル開発

**環境要件：** Node.js >= 16 / npm >= 7

```bash
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System
npm install
cd server && npm install && cd ..
node server/index.js    # バックエンド起動 (ポート 3001)
npm run dev             # フロントエンド開発サーバー起動
```

```bash
npm run build           # 本番ビルド
```

---

## English

A full-stack rural governance management system built with Vue 3 + Express + SQLite, providing digital solutions for grassroots rural governance.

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

**Backend**
- Node.js
- Express
- better-sqlite3
- Multer (file upload)
- XLSX (Excel parsing)

### Local Development

**Requirements:** Node.js >= 16 / npm >= 7

```bash
git clone https://github.com/zhangyuge-ope/Rural-Management-System.git
cd Rural-Management-System
npm install
cd server && npm install && cd ..
node server/index.js    # Start backend (port 3001)
npm run dev             # Start frontend dev server
```

```bash
npm run build           # Production build
```

### Project Structure

```
rural-governance/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── server/
│   ├── index.js
│   ├── database.js
│   ├── check_db.js
│   └── package.json
└── src/
    ├── main.ts
    ├── App.vue
    ├── router/
    ├── stores/
    ├── views/
    ├── components/
    ├── utils/
    ├── types/
    └── styles/
```

---

## 许可证 / ライセンス / License

本项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh) 许可协议。

本プロジェクトは [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) ライセンスの下で提供されています。

This project is licensed under the [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) license.

您可以自由共享和演绎本作品，但必须署名且**不得用于商业目的**。

自由に共有・改変できますが、帰属表示が必要であり、**商業目的での使用は禁止**されています。

You are free to share and adapt, but must give attribution and **may not use for commercial purposes**.

Copyright © 2026 烟雨宇云