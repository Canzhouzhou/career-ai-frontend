# AI 职业规划助手 — 前端

> 基于 **Vue 3 + Vite + Element Plus + ECharts + Pinia** 构建的企业级智能职业规划平台前端。

---

## 📋 目录

1. [项目概述](#-项目概述)
2. [技术栈](#-技术栈)
3. [目录结构详解](#-目录结构详解)
4. [功能模块详解（结合代码）](#-功能模块详解结合代码)
5. [开发指南](#-开发指南)
6. [构建与部署](#-构建与部署)
7. [前端优化措施（详细版）](#-前端优化措施详细版)

---

## 1. 📌 项目概述

`AI 职业规划助手` 是一个面向大学生/求职者的智能职业规划平台。前端提供：

- **简历解析与管理** — 上传简历后由 AI 自动提取结构化信息
- **人岗匹配** — 四维匹配分析（技能/经验/教育/竞争力/地点/薪资）
- **职业规划** — AI 生成发展路径、成长计划、瓶颈分析、进度评估
- **AI 助手对话** — 基于简历上下文的智能问答
- **模拟面试** — AI 扮演面试官进行多轮互动面试
- **报告中心** — 生成并导出职业规划/匹配分析/能力报告（PDF/Word/Excel）
- **岗位热度统计** — 岗位访问排行与缓存管理
- **管理后台** — 学生档案管理、用户管理

---

## 2. 🛠 技术栈

| 类别      | 技术                                           | 用途说明                             |
| --------- | ---------------------------------------------- | ------------------------------------ |
| 框架      | **Vue 3** (Composition API + `<script setup>`) | 核心 UI 框架                         |
| 构建工具  | **Vite 5**                                     | 开发服务器与生产构建                 |
| 路由      | **Vue Router 4**                               | SPA 路由管理与导航守卫               |
| 状态管理  | **Pinia**                                      | 全局状态管理（auth store）           |
| UI 组件库 | **Element Plus 2.8**                           | 企业级组件：表单、表格、对话框、菜单 |
| 图表      | **ECharts 6 + vue-echarts 8**                  | 能力雷达图、饼图、柱状图、折线图     |
| HTTP 请求 | **Axios 1.7**                                  | API 请求、拦截器、Token 管理         |
| CSS       | **Scoped Styles + CSS 变量**                   | 组件样式隔离、主题系统               |
| 图标      | **@element-plus/icons-vue**                    | Element Plus 图标库                  |

---

## 3. 📁 目录结构详解

```
frontend/
├── index.html                     # Vite 入口 HTML
├── package.json                   # 依赖与脚本
├── vite.config.js                 # Vite 构建/代理/输出配置
├── .env.development               # 开发环境变量
│
├── public/                        # 静态资源（直接复制）
│
├── src/
│   ├── main.js                    # Vue 应用入口：挂载、注册插件、路由
│   ├── App.vue                    # 根组件
│   │
│   ├── api/                       # API 层——所有后端接口封装
│   │   ├── http.js                # Axios 实例、请求/响应拦截器、401 处理
│   │   ├── auth.js                # 认证接口（登录/注册/验证）
│   │   ├── jobs.js                # 岗位相关接口（列表/详情/画像/分页）
│   │   ├── matching.js            # 人岗匹配接口（快速/高效/推荐）
│   │   ├── resume.js              # 简历操作（上传/解析/历史/详情）
│   │   ├── students.js            # 学生档案管理
│   │   ├── ai.js                  # AI 助手聊天接口
│   │   ├── reports.js             # 报告生成与导出（PDF/Word/Excel）
│   │   ├── career.js              # 职业规划接口
│   │   ├── graph.js               # 知识图谱接口（图谱/路径/展开/集群）
│   │   ├── mockInterview.js       # 模拟面试接口
│   │   ├── captcha.js             # 验证码接口
│   │   └── hotJobs.js             # 岗位热度接口（排行/缓存/预热）
│   │
│   ├── stores/                    # Pinia 状态管理
│   │   └── auth.js                # 认证 Store：Token、用户信息、登录/登出/角色判断
│   │
│   ├── router/                    # 路由配置
│   │   └── index.js               # 路由表、懒加载、导航守卫（权限控制）
│   │
│   ├── layouts/                   # 布局组件
│   │   └── MainLayout.vue         # 主布局：侧边栏 + 顶栏 + 内容区 + 用户菜单
│   │
│   ├── views/                     # 视图页面（按功能模块组织）
│   │   ├── auth/                  # 认证页
│   │   │   ├── Login.vue          # 登录页（含验证码）
│   │   │   └── Register.vue       # 注册页
│   │   ├── Dashboard.vue          # 工作台（统计卡片/雷达图/概览饼图/常用入口）
│   │   ├── Matching.vue           # 人岗匹配（画像/单次匹配/推荐/维度分析）
│   │   ├── Career.vue             # 职业规划（路径/成长计划/目标建议/瓶颈分析/调整计划）
│   │   ├── Resume.vue             # 简历中心（上传/解析结果展示/历史记录）
│   │   ├── Analysis.vue           # 能力分析
│   │   ├── Reports.vue            # 报告中心（选择类型/匹配岗位/导出多格式）
│   │   ├── AiCenter.vue           # AI 助手（聊天/历史侧栏）
│   │   ├── MockInterview.vue      # 模拟面试（多轮对话/语音输入/报告）
│   │   ├── HotJobs.vue            # 岗位热度（排行榜图表/缓存状态）
│   │   ├── Jobs.vue               # 岗位管理/浏览
│   │   ├── Students.vue           # 学生档案（管理员）
│   │   └── admin/
│   │       └── Users.vue          # 用户管理（管理员）
│   │
│   ├── components/                # 通用/可复用组件
│   │   ├── DimBlock.vue           # 匹配维度展示组件（得分/优势/差距/建议）
│   │   ├── charts/
│   │   │   ├── DashboardRadarChart.vue   # 工作台能力雷达图
│   │   │   └── JobGraphChart.vue         # 岗位图谱可视化
│   │   └── ...                    # 其他复用组件
│   │
│   ├── composables/               # 组合式函数
│   │   └── useJobList.js          # 岗位列表逻辑（加载/搜索/格式化/分页批量拉取）
│   │
│   └── utils/
│       └── download.js            # 文件下载工具（blob → a.click 下载）
```

---

## 4. 🧩 功能模块详解（结合代码）

### 4.1 认证模块

**文件：** `src/stores/auth.js` + `src/api/http.js`

Pinia Store 管理认证全生命周期：

```javascript
// stores/auth.js
const token = ref(localStorage.getItem(TOKEN_KEY) || "");
const refreshToken = ref(localStorage.getItem(REFRESH_KEY) || "");
const userInfo = ref(JSON.parse(localStorage.getItem(USER_KEY) || "null"));

const isAdmin = computed(() => {
  const r = userInfo.value?.role;
  return r === "ADMIN" || r === "SUPER_ADMIN";
});
```

- **Token 持久化**：登录成功后分别存入 `localStorage`（`cp_token` / `cp_refresh` / `cp_user`），刷新页面自动恢复
- **角色判断**：`isAdmin` 计算属性检查 `role` 字段，控制路由/侧栏/功能入口的可见性
- **请求拦截器**：`http.js` 中自动从 localStorage 读取 Token，注入 `Authorization: Bearer <token>` 请求头
- **401 自动处理**：响应拦截器在收到 401/403 时清除本地认证信息，自动跳转登录页并带上 `redirect` 参数

### 4.2 路由与权限控制

**文件：** `src/router/index.js`

```javascript
// 路由懒加载
component: () => import('@/views/Dashboard.vue')

// 路由元信息守卫
meta: { requiresAuth: true }
meta: { requiresAdmin: true, title: '用户管理' }

// 导航守卫
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  // 1. 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} · AI 职业规划` : 'AI 职业规划助手'
  // 2. 需要登录但未认证 → 跳转登录
  if (requiresAuth && !auth.isAuthenticated) next({ name: 'login', query: { redirect: to.fullPath } })
  // 3. 已登录用户访问登录页 → 跳转工作台
  if (to.meta.guest && auth.isAuthenticated) next({ name: 'dashboard' })
  // 4. 需要管理员但角色不符 → 跳转工作台
  if (requiresAdmin && !auth.isAdmin) next({ name: 'dashboard' })
  next()
})
```

- **动态页面标题**：每个路由的 `meta.title` 自动拼接为 `"XXX · AI 职业规划"`
- **登录后重定向**：登录成功后回到之前试图访问的页面（`redirect` 参数）

### 4.3 工作台

**文件：** `src/views/Dashboard.vue`

工作台是用户登录后的首页，包含：

- **Hero 横幅**：成长阶段进度条（`el-progress` + `striped` 流光动画）
- **统计卡片**：学生档案数（仅管理员）、岗位条目数、AI 服务状态、当前用户名
- **能力雷达图**：管理员显示系统统计数据，普通用户显示个人能力（学习/创新/团队/沟通/专业/项目/实习/学术）
- **系统概览饼图**：岗位数量、学生档案、生成报告、模拟面试的分布（ECharts 环形图）
- **常用入口网格**：9 个路由入口卡片，按用户角色过滤（如管理员显示"学生档案"入口）

```javascript
// 异步加载雷达图组件——代码分割
const DashboardRadarChart = defineAsyncComponent(
  () => import("@/components/charts/DashboardRadarChart.vue"),
);
```

### 4.4 人岗匹配

**文件：** `src/views/Matching.vue` + `src/components/DimBlock.vue`

这是平台最核心的功能，涵盖：

#### 求职画像展示

- 从 `resumeApi.me()` 解析 `/api/resumes/me` 返回数据
- `buildProfileSnapshot()` 函数从 `profileJson` 提取基本信息、技能标签、自我评价
- 计算档案完整度 `completenessPct`，< 25% 提示去简历中心上传

#### 画像输入模式

用户可在前端维护自定义画像，两种模式：

- **JSON 画像**：直接编辑 JSON 对象（技能/教育/经验/行业/薪资/地点）
- **简历文本**：粘贴纯文本简历，发送到后端时作为原始文本

```javascript
// 双模式切换
<el-radio-group v-model="profileEditor.mode" size="small">
  <el-radio-button label="json">JSON画像</el-radio-button>
  <el-radio-button label="resumeText">简历文本</el-radio-button>
</el-radio-group>
```

#### 匹配分析

两种匹配模式：

- **快速匹配**：`matchingApi.myAnalyzeByProfile(jid, profile)` — 单轮分析
- **高效匹配**：`matchingApi.myAnalyzeByProfileEnhanced(jid, profile)` — 多轮评审，质量更高

#### 匹配结果展示

- **综合得分**：环形（`score-ring`）
- **匹配雷达图**：ECharts 雷达图，对比"个人能力"与"岗位要求"六维度（技能/经验/教育/竞争力/地点/薪资）
- **维度详情**：每个维度通过 `DimBlock.vue` 组件展示得分、优势、差距、建议

```javascript
// DimBlock.vue —— 匹配维度展示
<template>
  <div v-if="d" class="dim-lines">
    <p><strong>得分：</strong>{{ d.score ?? '—' }} · {{ d.level || '' }}</p>
    <p v-if="d.strengths?.length"><strong>优势：</strong>{{ d.strengths.join('；') }}</p>
    <p v-if="d.gaps?.length"><strong>差距：</strong>{{ d.gaps.join('；') }}</p>
    <p v-if="d.recommendations?.length"><strong>建议：</strong>{{ d.recommendations.join('；') }}</p>
  </div>
</template>
```

#### 岗位推荐

- 基于画像的推荐结果以表格展示（职位/行业/公司/薪资/操作）
- 支持查看详情（浮动抽屉）和岗位画像（对话框）

### 4.5 简历中心

**文件：** `src/views/Resume.vue`

- **文件上传**：使用 `el-upload` 拖拽上传，`limit: 1` 单文件模式
- **AI 解析**：上传后自动调用 AI 解析，返回结构化 JSON
- **结果展示**：
  - 基本信息（姓名/邮箱/电话/求职意向）
  - 教育背景（学校/专业/学位/时间线）
  - 工作经验（公司/职位/职责列表）
  - 专业技能（专业能力标签 + 技术能力标签）
  - 项目经历/自我评价/证书等
- **历史记录**：每次解析保存到后端，支持历史回看

### 4.6 职业规划

**文件：** `src/views/Career.vue`

以 `el-tabs` 分为 5 个子功能：

| Tab       | 功能                                               | 关键代码                                                            |
| --------- | -------------------------------------------------- | ------------------------------------------------------------------- |
| 发展路径  | AI 生成当前用户的职业发展路径                      | `careerApi.generatePath()`                                          |
| 成长计划  | 用户输入目标/行业/薪资 → 生成计划 + ECharts 进度图 | `careerApi.generateGrowthPlan()`                                    |
| 目标建议  | 输出推荐目标列表                                   | `careerApi.getGoals()`                                              |
| 瓶颈/进度 | 瓶颈分析 + 进度评估，各带 ECharts 图表             | `careerApi.bottleneckAnalysis()` / `careerApi.progressAssessment()` |
| 调整计划  | 选岗位 + 原因 + 新时间线 → 调整成长计划            | `careerApi.adjustPlan()`                                            |

### 4.7 AI 助手

**文件：** `src/views/AiCenter.vue`

- **双栏布局**：左侧解析历史（可点击查看 JSON 详情），右侧对话区域
- **对话气泡**：区分 `user` / `assistant` 角色，HTML 转义防 XSS（`escHtml`）
- **快捷键**：`Enter` 发送，`Shift+Enter` 换行
- **加载态**：发送期间显示"正在思考…"气泡

```javascript
async function send() {
  const text = input.value?.trim();
  if (!text || sending.value) return;
  messages.value.push({ role: "user", content: text });
  input.value = "";
  sending.value = true;
  const { data } = await aiApi.chat({ content: text });
  messages.value.push({ role: "assistant", content: data?.reply || "…" });
  sending.value = false;
}
```

### 4.8 模拟面试

**文件：** `src/views/MockInterview.vue`

- **会话管理**：`POST /api/mock-interview/sessions` 创建新会话
- **多轮对话**：支持连续问答，每次 `reply` 请求带上 `sessionId`
- **语音输入**：检测浏览器 `SpeechRecognition` 支持，可选语音转文字
- **面试报告**：结束会话后生成并展示《面试反馈报告》
- **状态跟踪**：`IN_PROGRESS` / `COMPLETED` 状态切换

### 4.9 报告中心

**文件：** `src/views/Reports.vue`

- 4 种报告类型：学生画像 / 职业规划 / 匹配分析 / 完整报告
- 匹配报告需要选择一个岗位
- 3 种导出格式：PDF / Word / Excel（后端生成 + `responseType: 'blob'` 下载）

```javascript
// reports.js —— 导出接口
myExportPdf: (body) => http.post('/api/reports/me/export/pdf', body, { responseType: 'blob' }),
myExportWord: (body) => http.post('/api/reports/me/export/word', body, { responseType: 'blob' }),
myExportExcel: (body) => http.post('/api/reports/me/export/excel', body, { responseType: 'blob' }),
```

### 4.10 岗位热度统计

**文件：** `src/views/HotJobs.vue`

- **排行榜**：岗位访问次数排行，ECharts 柱状图可视化
- **缓存管理**：显示已缓存画像数量/最后预热时间，支持手动刷新排行和预热缓存
- **单个岗位查询**：按岗位 ID 查询具体访问次数

### 4.11 管理后台

**文件：** `src/views/Students.vue` + `src/views/admin/Users.vue`

管理员专属功能，侧栏中"管理"分组下的路由受 `requiresAdmin` 守卫保护：

- **学生档案**：查看/管理所有学生用户
- **用户管理**：用户列表、角色分配等

---

## 5. 💻 开发指南

### 环境要求

| 工具    | 版本要求        |
| ------- | --------------- |
| Node.js | >= 18.0.0       |
| npm     | >= 9.0.0        |
| IDE     | VS Code（推荐） |

### 本地启动

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖
npm install

# 3. 启动开发服务器（默认端口 5173）
npm run dev
```

### 代理配置

`vite.config.js` 中配置了 `/api` 请求代理到后端：

```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: process.env.VITE_PROXY_TARGET || 'http://localhost:8080',
      changeOrigin: true,
      secure: false,
    },
  },
}
```

- 默认代理到本机 `localhost:8080`（Spring Boot 后端）
- 可通过环境变量 `VITE_PROXY_TARGET` 覆盖：`VITE_PROXY_TARGET=http://192.168.1.100 npm run dev`

### 环境变量

`frontend/.env.development`：

```env
VITE_API_BASE=     # API 基础路径（空字符串表示同域请求）
VITE_PROXY_TARGET=http://localhost:8080   # 代理目标地址
```

---

## 6. 🚀 构建与部署

### 生产构建

```bash
npm run build
```

构建产物输出到 `../src/main/resources/static/`（Spring Boot 的静态资源目录），`vite.config.js` 配置：

```javascript
build: {
  outDir: path.resolve(__dirname, '../src/main/resources/static'),
  emptyOutDir: true,
  assetsDir: 'assets',
  rollupOptions: {
    output: {
      manualChunks: {
        'element-plus': ['element-plus'],
        'vue-vendor': ['vue', 'vue-router', 'pinia'],
      },
    },
  },
}
```

### 代码分割策略

| 分包           | 包含内容                  | 说明                                 |
| -------------- | ------------------------- | ------------------------------------ |
| `element-plus` | Element Plus UI 库        | 单独打包，体积较大但变化少，长期缓存 |
| `vue-vendor`   | Vue 核心 + Router + Pinia | 框架内核，几乎不变化                 |
| `app`          | 项目源码                  | 按路由懒加载进一步拆分               |

### Docker 部署

```bash
# 构建 Docker 镜像（从项目根目录）
docker build -t career-planner-frontend -f Dockerfile .

# 运行
docker run -d -p 80:80 career-planner-frontend
```

---

## 7. 🎯 前端优化措施（详细版）

### 7.1 构建与打包优化

#### 已实施的优化

- ✅ `manualChunks` 已将 `element-plus` 和 `vue-vendor` 拆分为独立 chunk
- ✅ `emptyOutDir: true` 避免旧文件残留

#### 可进一步优化的方向

**1. 更精细的代码分割策略**

当前 `manualChunks` 仅按库拆分。可进一步按功能模块拆包：

```javascript
// vite.config.js — 按路由模块拆分
rollupOptions: {
  output: {
    manualChunks(id) {
      if (id.includes('/views/Dashboard.vue')) return 'chunk-dashboard'
      if (id.includes('/views/Matching.vue')) return 'chunk-matching'
      if (id.includes('/views/Career.vue')) return 'chunk-career'
      if (id.includes('/views/Resume.vue')) return 'chunk-resume'
      if (id.includes('/views/Reports.vue')) return 'chunk-reports'
      if (id.includes('/views/AiCenter.vue')) return 'chunk-ai'
      if (id.includes('/views/MockInterview.vue')) return 'chunk-interview'
      if (id.includes('/views/HotJobs.vue')) return 'chunk-hotjobs'
      // element-plus 内部的 echarts 相关模块单独提取
      if (id.includes('echarts')) return 'chunk-echarts'
    },
  },
},
```

**2. Gzip / Brotli 压缩**

安装插件启用预压缩，减小网络传输体积：

```bash
npm install -D vite-plugin-compression
```

```javascript
import viteCompression from "vite-plugin-compression";

export default defineConfig({
  plugins: [
    vue(),
    viteCompression({
      algorithm: "brotliCompress", // Brotli 压缩率更高
      ext: ".br",
      threshold: 1024, // 仅压缩 > 1KB 的文件
      deleteOriginFile: false,
    }),
    viteCompression({
      algorithm: "gzip", // 兼容降级
      ext: ".gz",
      threshold: 1024,
    }),
  ],
});
```

**3. Tree Shaking 优化**

- Element Plus 当前是整包引入（`import ElementPlus from 'element-plus'`），可改为按需引入
- 使用 `unplugin-vue-components` + `unplugin-auto-import` 自动按需加载组件和样式：

```bash
npm install -D unplugin-vue-components unplugin-auto-import
```

```javascript
// vite.config.js
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({ resolvers: [ElementPlusResolver()] }),
    Components({ resolvers: [ElementPlusResolver()] }),
  ],
});
```

**4. 图片资源优化**

- 所有 UI 图标已使用 Element Plus 图标库（SVG），无需优化
- 如有用户头像等图片资源，应使用 `vite-plugin-imagemin` 压缩
- 用户上传的简历文件直接以原始格式上传（Word/PDF），前端不做处理

### 7.2 运行时性能优化

#### 已实施的优化

- ✅ 路由级懒加载（`() => import(...)`）
- ✅ 组件级异步加载（`defineAsyncComponent` 加载雷达图）
- ✅ `computed` 替代方法调用（自动缓存依赖）
- ✅ ECharts 按需注册（`use([PieChart, LineChart, ...])` 只加载需要模块）
- ✅ `v-memo` / `v-once` 在部分静态内容中使用

#### 可进一步优化的方向

**1. 虚拟滚动处理大数据列表**

`Matching.vue` 的推荐表格和 `Jobs.vue` 的岗位列表可能包含大量数据。使用虚拟滚动代替常规 `el-table`：

```bash
npm install vueuc
```

```vue
<template>
  <RecycleScroller
    :items="rec.list"
    :item-size="48"
    key-field="id"
    v-slot="{ item }"
  >
    <div class="rec-row">{{ item.job?.title }}</div>
  </RecycleScroller>
</template>
```

**2. 匹配结果中的折叠面板缓存**

```vue
<!-- 当前：每次展开都创建 DimBlock -->
<el-collapse-item title="技能匹配" name="1">
  <dim-block :d="analyze.result.skillMatch" />
</el-collapse-item>

<!-- 优化：使用 keep-alive 缓存展开结果 -->
```

**3. ECharts 性能优化**

- 当前图表在组件卸载时不会自动销毁，应在 `onUnmounted` 中调用 `chart.dispose()`
- vue-echarts 已配置 `autoresize` 属性，自动监听容器变化
- 对于 `Career.vue` 中多个 ECharts 实例，应使用 `shallowRef` 避免不必要的响应式追踪

```javascript
import { shallowRef } from 'vue'

// 使用 shallowRef 替代 ref，避免深度响应式
const chartOption = shallowRef({ ... })
```

**4. 避免不必要的重渲染**

- 使用 `v-memo` 标记静态列表项
- 大数组过滤/排序操作在 `computed` 中完成，而非在模板内用方法
- `Dashboard.vue` 中 `quick` 数组使用 `computed` 按角色过滤，实现正确

### 7.3 网络请求优化

#### 已实施的优化

- ✅ Axios 统一拦截器处理 Token 注入和 401 错误
- ✅ 120s 请求超时配置
- ✅ `catch` 捕获请求失败，避免白屏
- ✅ `Promise.all` 并行请求（`Dashboard.vue` 中 `studentsApi.list()` + `jobsApi.list()` + `aiApi.status()`）

#### 可进一步优化的方向

**1. 请求去重与防抖**

`useJobList.js` 中的分页批量拉取在大列表时可能出现重复请求，添加请求去重：

```javascript
// composables/useJobList.js
const pendingRequests = new Map();

async function dedupedRequest(key, fetcher) {
  if (pendingRequests.has(key)) return pendingRequests.get(key);
  const promise = fetcher().finally(() => pendingRequests.delete(key));
  pendingRequests.set(key, promise);
  return promise;
}
```

**2. 接口级缓存**

对于不经常变化的数据（如岗位列表、系统统计），使用内存缓存减少请求：

```javascript
// 使用缓存装饰器
const cache = new Map();
const CACHE_TTL = 60 * 1000; // 1 分钟

async function withCache(key, fetcher, ttl = CACHE_TTL) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < ttl) return cached.data;
  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}
```

**3. 性能更好的分页策略**

`useJobList.js` 中当前使用 `do-while` 循环逐页请求，最多请求 8 页。可改进：

- 使用 `ElMessage.info('加载中...')` 提示用户后台批量加载
- 考虑后端提供一次返回全部数据的接口（已有 `jobsApi.list()` 全量接口）
- 或者使用 SSE / WebSocket 推送批量加载进度

**4. 错误重试机制**

对于不稳定的 AI 接口（`/api/ai/chat`），添加自动重试：

```javascript
// http.js 添加重试拦截器
http.interceptors.response.use(null, async (err) => {
  const config = err.config;
  if (!config || config._retryCount >= 3) return Promise.reject(err);
  config._retryCount = (config._retryCount || 0) + 1;
  await new Promise((r) => setTimeout(r, 1000 * config._retryCount)); // 指数退避
  return http(config);
});
```

### 7.4 用户体验优化

#### 已实施的优化

- ✅ 骨架屏加载态（`el-skeleton` 用于 Dashboard 统计卡片）
- ✅ 加载状态标识（`:loading` prop 控制按钮 loading 态）
- ✅ 空状态提示（"尚未形成可匹配的简历档案"等）
- ✅ 操作成功/失败消息提示（`ElMessage.success` / `ElMessage.error`）
- ✅ 搜索防抖（岗位选择器的 `remote-method`）
- ✅ 404 兜底路由（`/:pathMatch(.*)*` 重定向到首页）
- ✅ 用户头像首次字母生成（`avatarLetter`）

#### 可进一步优化的方向

**1. 全局骨架屏方案**

当前仅在 Dashboard 使用了骨架屏。可为所有页面统一加载过渡：

```javascript
// 路由级别使用 NProgress 或全局 Loading
import NProgress from "nprogress";

router.beforeEach((to, from, next) => {
  NProgress.start();
  next();
});

router.afterEach(() => {
  NProgress.done();
});
```

**2. "空状态"组件统一**

当前各页面自行实现空状态显示，可抽取为全局组件：

```vue
<!-- components/EmptyState.vue -->
<template>
  <div class="empty-state">
    <el-icon :size="48" color="#94a3b8"><Inbox /></el-icon>
    <p class="empty-text">{{ text || "暂无数据" }}</p>
    <slot />
  </div>
</template>
```

**3. 乐观更新**

人岗匹配的"保存自定义画像"操作可先更新本地状态再发请求：

```javascript
// Matching.vue — 保存画像前先更新本地 profileEditor.profile
function saveProfileEditor() {
  const localCopy = { ...profileEditor.profile }; // 先保存到本地
  // 异步调用后端保存
  resumeApi.saveProfile(profileEditor.profile).catch(() => {
    // 失败回滚
    profileEditor.profile = localCopy;
    ElMessage.error("保存失败");
  });
}
```

**4. 键盘快捷键与无障碍**

- 搜索框添加 `/` 快捷键自动聚焦
- AI 助手添加 `Ctrl+Enter` 作为额外发送快捷键
- 为图标按钮添加 `aria-label`

**5. 持久化用户偏好**

画像输入模式（`useFrontProfile`）偏好可存入 `localStorage`：

```javascript
watch(
  () => analyze.useFrontProfile,
  (val) => {
    localStorage.setItem("cp_profile_mode", val);
  },
);
onMounted(() => {
  analyze.useFrontProfile = localStorage.getItem("cp_profile_mode") !== "false";
});
```

### 7.5 代码质量与工程化

#### 已实施的优化

- ✅ Composition API + `<script setup>` 统一风格
- ✅ 模块职责单一（API / Store / View / Component 分类清晰）
- ✅ 可复用逻辑提取为 composables（`useJobList.js`）
- ✅ 工具函数独立文件（`download.js`）

#### 可进一步优化的方向

**1. TypeScript 迁移**

当前项目全部使用 JavaScript，迁移到 TypeScript 能显著提升代码健壮性：

```typescript
// api/jobs.ts — 类型定义
interface Job {
  id: number;
  title: string;
  companyName?: string;
  industry?: string;
  salaryRange?: string;
  location?: string;
  description?: string;
  requirements?: string;
}

interface JobPagedResponse {
  list: Job[];
  total: number;
  page: number;
  size: number;
}
```

**2. 单元测试**

引入 Vitest + @vue/test-utils 测试核心逻辑：

```bash
npm install -D vitest @vue/test-utils
```

```javascript
// __tests__/useJobList.test.js
import { describe, it, expect } from "vitest";
import { formatJobOptionLabel } from "@/composables/useJobList";

describe("useJobList", () => {
  it("should format job option label with company", () => {
    const row = { job: { title: "前端工程师", companyName: "某科技公司" } };
    expect(formatJobOptionLabel(row)).toBe("前端工程师 · 某科技公司");
  });

  it("should handle missing company", () => {
    const row = { title: "前端工程师" };
    expect(formatJobOptionLabel(row)).toBe("前端工程师");
  });
});
```

**3. ESLint + Prettier 统一规范**

```bash
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin vue-eslint-parser
npm install -D prettier eslint-plugin-prettier eslint-config-prettier
```

**4. 组件封装规范**

当前 `DimBlock.vue` 是组件封装的良好范例，可推广：

- 单文件组件统一 `<template>` → `<script setup>` → `<style scoped>` 顺序
- Props 定义类型和默认值
- 使用 slot 支持自定义内容

### 7.6 安全优化

#### 已实施的优化

- ✅ Token 使用 HTTP Header 传递（`Authorization: Bearer`）
- ✅ 路由级权限控制（`requiresAdmin`）
- ✅ 非管理员隐藏管理员界面入口
- ✅ XSS 防护：`v-html` 仅用于后端返回的格式化内容，用户输入已转义
- ✅ 登录页跳转时清理 URL 参数

#### 可进一步优化的方向

**1. Token 存储安全**

当前 Token 存储在 `localStorage`，存在 XSS 窃取风险。改进方向：

```javascript
// 方案 1：使用 httpOnly Cookie（需后端配合）
// 方案 2：使用 Web Worker 隔离 localStorage 访问
// 方案 3：Token 短时效 + Refresh Token 轮换
```

**2. 输入校验与 XSS 防护**

虽然模板中 `v-html` 使用了 `escHtml()`，但建议在更上层统一防护：

```javascript
// utils/sanitize.js
export function sanitizeHtml(str) {
  const map = { "&": "&", "<": "<", ">": ">", '"': '"', "'": "&#x27;" };
  return String(str).replace(/[&<>"']/g, (c) => map[c]);
}
```

**3. API 错误信息暴露**

当前 401 响应直接暴露后端错误信息，建议在前端统一处理，避免泄漏敏感信息：

```javascript
// http.js 响应拦截器
if (err.response?.status === 401) {
  // 不显示后端原始错误信息
  ElMessage.error("登录已过期，请重新登录");
}
```

### 7.7 可维护性与可观测性

#### 已实施的优化

- ✅ 请求拦截器打印请求信息（`console.log('[HTTP] 请求 ... 携带 token'`）
- ✅ 错误处理中打印 `console.warn` / `console.error` 帮助调试

#### 可进一步优化的方向

**1. 前端监控与日志上报**

接入 Sentry 或自建日志上报，捕获生产环境错误：

```javascript
// 全局错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error("Global error:", err, info);
  // 上报到 Sentry
  // Sentry.captureException(err)
};
```

**2. 性能监控**

集成 `web-vitals` 库，监控 LCP / FID / CLS 等 Core Web Vitals：

```bash
npm install web-vitals
```

```javascript
import { onLCP, onFID, onCLS } from "web-vitals";
onLCP(console.log);
onFID(console.log);
onCLS(console.log);
```

**3. 请求耗时统计**

在 Axios 拦截器中统计并上报慢请求：

```javascript
http.interceptors.request.use((config) => {
  config.metadata = { startTime: Date.now() }
  return config
})

http.interceptors.response.use(
  (res) => {
    const duration = Date.now() - res.config.metadata.startTime
    if (duration > 5000) {
      console.warn(`[SLOW] ${res.config.url} took ${duration}ms`)
      // 上报慢请求
    }
    return res
  },
  ...
)
```

### 7.8 SEO 与可访问性

#### 已实施的优化

- ✅ 动态 `document.title` 设置
- ✅ `aria-hidden="true"` 装饰性元素（blobs）
- ✅ `aria-label` 部分区域标签

#### 可进一步优化的方向

**1. SPA SEO 提升**

- 使用 Vue Meta 管理页面 meta 标签：

```javascript
// 每个视图添加 meta 信息
import { useHead } from "@vueuse/head";
useHead({
  title: "人岗匹配 · AI 职业规划",
  meta: [{ name: "description", content: "基于 AI 的四维人岗匹配分析系统" }],
});
```

**2. 预渲染优化**

对于"关于"等静态页面使用 `@prerenderer/vite-plugin` 预渲染：

```javascript
import Prerenderer from "@prerenderer/vite-plugin";

export default defineConfig({
  plugins: [
    Prerenderer({
      staticDir: path.resolve(__dirname, "../src/main/resources/static"),
      routes: ["/", "/login"],
    }),
  ],
});
```

**3. 键盘导航完善**

- 所有按钮应可通过 Tab 键导航
- 对话框自动聚焦关闭按钮
- `el-table` 添加可聚焦行

### 7.9 国际化 i18n

当前所有文本为中文硬编码。若后续需要支持多语言：

```bash
npm install vue-i18n@9
```

```javascript
// i18n/index.js
import { createI18n } from "vue-i18n";
import zh from "./locales/zh-CN.json";
import en from "./locales/en-US.json";

export default createI18n({
  locale: "zh-CN",
  messages: { "zh-CN": zh, "en-US": en },
});
```

### 7.10 性能总结与优先级

以下是各优化项的优先级建议（基于当前代码现状）：

| 优先级 | 优化项                     | 预期收益             | 实施难度 |
| ------ | -------------------------- | -------------------- | -------- |
| 🔴 P0  | TypeScript 迁移            | 减少运行时类型错误   | 高       |
| 🔴 P0  | Gzip/Brotli 压缩           | 减少 60-70% 传输体积 | 低       |
| 🔴 P0  | ESLint + Prettier          | 统一代码风格         | 低       |
| 🟡 P1  | ECharts 按需引入（已部分） | 减少 chunk 体积      | 低       |
| 🟡 P1  | 接口缓存 + 请求去重        | 减少重复 API 调用    | 中       |
| 🟡 P1  | 虚拟滚动优化列表           | 大数据集性能提升     | 中       |
| 🟡 P1  | Element Plus 按需引入      | 减少无用组件         | 中       |
| 🟢 P2  | 错误上报 (Sentry)          | 主动发现生产问题     | 低       |
| 🟢 P2  | 用户体验：乐观更新         | 提升交互流畅度       | 中       |
| 🟢 P2  | 性能监控 (Web Vitals)      | 量化性能指标         | 低       |
| 🔵 P3  | 国际化 i18n                | 多语言支持           | 高       |
| 🔵 P3  | 预渲染 / SSR               | SEO 优化             | 高       |
| 🔵 P3  | 组件单元测试               | 代码质量保障         | 中       |

---

## 📚 附录

### 关键文件索引

| 文件                            | 职责                | 行数 |
| ------------------------------- | ------------------- | ---- |
| `src/main.js`                   | Vue 应用入口        | ~20  |
| `src/api/http.js`               | Axios 实例 + 拦截器 | 43   |
| `src/stores/auth.js`            | 认证状态管理        | 87   |
| `src/router/index.js`           | 路由表 + 导航守卫   | 76   |
| `src/views/Dashboard.vue`       | 工作台首页          | 787  |
| `src/views/Matching.vue`        | 人岗匹配核心页      | 1285 |
| `src/views/Career.vue`          | 职业规划页          | 670  |
| `src/views/Resume.vue`          | 简历中心            | 792  |
| `src/views/AiCenter.vue`        | AI 助手对话页       | 365  |
| `src/views/MockInterview.vue`   | 模拟面试            | 334  |
| `src/views/Reports.vue`         | 报告中心            | 603  |
| `src/views/HotJobs.vue`         | 岗位热度            | 511  |
| `src/composables/useJobList.js` | 岗位列表组合式函数  | 76   |
| `src/components/DimBlock.vue`   | 匹配维度展示组件    | 14   |

### 后端 API 前缀对照

| 前端模块 | API 前缀                | 说明                |
| -------- | ----------------------- | ------------------- |
| 认证     | `/api/user/*`           | 登录/注册/验证/登出 |
| 岗位     | `/api/jobs/*`           | 列表/分页/详情/画像 |
| 匹配     | `/api/matching/*`       | 分析/推荐           |
| 简历     | `/api/resumes/*`        | 上传/解析/历史      |
| AI       | `/api/ai/*`             | 聊天                |
| 职业规划 | `/api/career/*`         | 路径/计划/评估      |
| 报告     | `/api/reports/*`        | 生成/导出           |
| 图谱     | `/api/graph/*`          | 图谱/路径/展开      |
| 模拟面试 | `/api/mock-interview/*` | 会话/问答           |
| 热度     | `/api/hot-jobs/*`       | 排行/缓存           |
| 验证码   | `/api/captcha/*`        | 生成/验证           |

---

> **维护者**：AI 职业规划团队  
> **最后更新**：2025 年 7 月  
> **技术咨询**：请提交 Issue 或联系后端团队
