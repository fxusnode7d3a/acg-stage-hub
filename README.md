# ACG Stage Hub (Starter Tier Slot 5)

单容器双应用二次元主题站，**纯云端多阶段 Docker 构建**（本地仅需几十 KB 门户与网关代码，不占用本机硬盘与性能）：
- `/`：ACG Stage Hub 门户 + 可选 Firebase Google 登录 & Firestore 云存档
- `/mmd/`：`culdo/web-mmd`（3D MMD 实时舞台、9 机位导演模式、Dope-sheet 运镜时间轴）
- `/airi/`：`moeru-ai/airi`（`@proj-airi/stage-web`，VRM / Live2D 实时语音 AI 看板娘）
- `/healthz`：健康检查

## 云端部署（Antigravity Remote Agent）
在 Antigravity 中打开本目录并触发 Remote Agent 部署到现有项目 `totemic-phalanx-54flp`（`us-west2`），服务名 `acg-stage`，允许公开访问（unauthenticated）。

上线后补两步一次性配置（不触碰 ZBRA 现有 `zbra_users` 数据）：
1. 在 Firebase Auth → Authorized Domains 加入新生成的 `*.cloud.run` 域名。
2. 在 Firestore (`zbra-portal-db`) 安全规则中追加独立集合权限：
```
match /acg_stage_presets/{uid}/items/{docId} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```
