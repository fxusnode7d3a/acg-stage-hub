# `acg-stage` 部署与版本状态文档

- **线上短域名**：https://acg-stage.cloud.run/
- **子应用入口**：
  - 3D MMD 舞台：https://acg-stage.cloud.run/mmd/
  - AIRI 赛博看板娘：https://acg-stage.cloud.run/airi/
- **健康检查**：https://acg-stage.cloud.run/api/health → `{"ok":true,"service":"acg-stage","mmdReady":true,"airiReady":true}`
- **GCP 项目 / 区域**：`totemic-phalanx-54flp` / `us-west2`（Starter Tier 槽位 4/10）
- **GitHub 仓库**：https://github.com/fxusnode7d3a/acg-stage-hub
- **上游源码**：`culdo/web-mmd`、`moeru-ai/airi` (`@proj-airi/stage-web`)

## Firebase Auth & Firestore 关联
- 共用 `totemic-phalanx-54flp` 的 Firebase Google Sign-In（已授权 `acg-stage.cloud.run` 及 `.run.app` 域名）。
- Firestore (`zbra-portal-db`) 独立集合：`acg_stage_presets/{uid}/items/{docId}`（已通过 5/5 安全规则审计并发布，与 `zbra_users` 完全隔离）。
- 完整跨项目拓扑与本地 `gcloud` 一键更新说明见同目录 [`CLOUD_RUN_AND_ZBRA_ARCHITECTURE.md`](./CLOUD_RUN_AND_ZBRA_ARCHITECTURE.md)。
