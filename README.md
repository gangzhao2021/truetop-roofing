# TrueTop Roofing 官网

专业屋顶维护服务网站 - Professional Roofing Services Website

## 🌟 功能特性

- ✅ 响应式设计（手机/平板/电脑）
- ✅ 中英文双语切换
- ✅ 在线联系表单（自动邮件通知）
- ✅ 真实工程案例展示
- ✅ 服务项目介绍
- ✅ 联系方式展示

## 🚀 部署到 Vercel

### 方式 1：通过 Vercel 导入（推荐）

1. 访问 [Vercel](https://vercel.com)
2. 使用 GitHub 账号登录
3. 点击 "Add New Project"
4. 选择 "Import Git Repository"
5. 连接此 GitHub 仓库
6. Vercel 会自动检测配置，直接点击 "Deploy"
7. 等待 2-3 分钟，部署完成！

### 方式 2：使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 部署
vercel
```

## 📧 邮件通知配置

表单提交会发送邮件到：`gangzhao2021@gmail.com`

使用 Vercel Function (`/api/contact`) 调用 Resend API 服务。

需要在 Vercel 项目环境变量中配置：

- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

## 🛠️ 本地开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build
```

## 📞 联系方式

- **电话**: 647-868-5188
- **邮箱**: ryanzhao.realtor@gmail.com
- **服务区域**: 加拿大多伦多地区 200公里范围内

## 🎨 技术栈

- React 18
- TypeScript
- Tailwind CSS v4
- Vite
- Vercel Functions (后端)
- Resend (邮件服务)

---

Built with ❤️ by Claude Code
