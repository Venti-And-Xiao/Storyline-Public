# Storyline

Storyline 用于管理影视创作中的灵感、故事线、剧本、分镜和剧组协作。前端位于 `FrontEnd/`，Flask API 位于 `server/`，可选的 Yjs 协作服务位于 `editor/`。

## 数据库

建议使用 MySQL 8.4。创建字符集为 `utf8mb4` 的数据库和本地应用用户，在 `server/config.json` 检查连接参数。默认库名为 `StorylineWeb`，应用用户名为 `storyline`。通过环境变量 `STORYLINE_DB_PASSWORD` 提供密码。建表和升级用有相应权限的数据库账号执行。

- **新库**仅导入 [database/combined.sql](database/combined.sql)。建表顺序已按外键依赖排列，包含初始剧组角色和审核状态。分表文件用于查阅，不能直接按文件名顺序执行。
- **已有旧版数据库**请先备份，停止写入，在副本上验证后再执行一次 [database/upgrade.sql](database/upgrade.sql)。适用于旧版公开库的完整表结构，若曾手动增删外键或索引，先比对约束名。该脚本启用用户、剧组和标签编号自增，扩展灵感正文，更新外键和选项。MySQL 的 DDL 会隐式提交，遇到错误请检查已生效的步骤再继续。
- 升级时先将活跃协作编辑保存至数据库，然后一起更新前端、API 和协作服务。旧版按标题命名的房间不会自动映射到按剧本编号命名的新房间。旧版认证表单曾将教育背景和代表作绑定颠倒，脚本保留已有记录的原值。

## 本地启动

使用 Python 3.12、Node.js 22.22.3+ 或 24.15+ 及 npm。在项目根目录创建并激活 Python 虚拟环境，配置数据库后执行下列命令。

```sh
python -m pip install -r requirements.txt
npm --prefix FrontEnd ci
./run.sh
```

Windows 下可先运行 `install.cmd`，再运行 `run.cmd`。也可以分别运行 `python -m server.app` 和 `npm --prefix FrontEnd start`。Flask 开发服务使用 `http://127.0.0.1:5000`，浏览器访问 `http://localhost:4200`。Linux 下按 Ctrl+C 可同时停止两个服务。

### 服务配置

- `server/config.json` 中的 `webmaster` 默认为 `null`。需要站长权限时填入本地用户的数字 UID。站长可在后台向其他用户授予 `RoleChecker` 角色。审核按授权生效日期和到期日期判断。
- 邮箱验证和密码找回需要 `STORYLINE_SMTP_HOST`、`STORYLINE_SMTP_USER` 和 `STORYLINE_SMTP_PASSWORD`。发件地址为 SMTP 用户名。默认在 587 端口使用 STARTTLS，设置 `STORYLINE_SMTP_PORT=465` 可用隐式 TLS。
- 后端允许 `http://localhost:4200` 和 `http://127.0.0.1:4200` 跨域访问。部署时用 `STORYLINE_ALLOWED_ORIGINS` 设置允许的前端来源，多个来源用逗号分隔。
- 在 `FrontEnd/src/environments/` 配置 API 和协作服务地址。Flask 开发服务可用 `python -m server.app --ssl` 启用 HTTPS，证书和私钥为 `/ssl/cert.pem` 和 `/ssl/cert.key`。如需启用 FastGPT，请在相应布局组件填写自己的 `shareId`。

### 可选的实时协作

单人编辑可直接读写数据库。剧本、故事线流程图和分镜表共用实时协作服务。启用实时协作需在 Flask 和 Node.js 两个进程中配置同一个随机密钥 `STORYLINE_EDITOR_SECRET`，至少 32 字节。可通过 `python -c "import secrets; print(secrets.token_hex(32))"` 在本地生成，保存在服务端的密钥配置中。前端不需要此密钥。API 仅向有编辑权限的用户签发有效期为 5 分钟的房间连接凭据，编辑器在保存时刷新凭据，空闲时通过只读请求续期。

在项目根目录执行 `npm ci` 和 `npm run start:editor`。服务默认在 `0.0.0.0:9000` 监听，本机开发可设置 `HOST=127.0.0.1`。配置 `STORYLINE_EDITOR_CERT` 和 `STORYLINE_EDITOR_KEY` 可替换默认证书路径。浏览器必须信任证书且证书域名应匹配 WSS 地址。可用 `YPERSISTENCE` 指定本地 LevelDB 目录。

**升级协作服务前**，请让在线成员保存后关闭旧页面，再一起更新前端、Flask 和 Node.js。新版使用 `storyline-v2` 协议，隔离旧版内存房间和 LevelDB 记录。旧房间中尚未保存到数据库的内容不会自动导入。

本次协作升级无需改表。请提醒所有成员刷新旧标签页，旧版分镜客户端未提交版本信息，无法检测编辑冲突。

**故事线和分镜表**按文档编号进入独立房间。实时服务传递在线状态、选中项和保存通知，页面通过 Flask 校验权限并从数据库读取更新。未配置密钥或实时服务断开时，页面约每 2.5 秒检查一次更新，此时仍可协作，但没有实时在线提示。

流程图在短暂停止操作后自动保存，按节点、连线及其属性合并。分镜表在确认保存后同步，按镜头字段合并。多人修改同一处时，编辑器会提示选择。移动或删除镜头时如果列表已更新，请核对最新顺序后重试。

**剧本**已有 HTML 在首次保存时转换为带版本标记的 JSON，正文和 Yjs 快照共同写入 `Script.ScriptContent`。预览仍通过 `getScriptContent` 返回的 `data` 读取 HTML。直接读库的工具需要适配新格式。请勿用旧版服务覆盖已转换的剧本。

编辑器仅在本地改动后自动保存。即使未启用实时协作，保存时也会校验版本，并在冲突时合并可用的协作快照。如果旧版客户端改写了纯 HTML，编辑器会提示先复制未保存的内容。断网时请保持页面打开，恢复网络后确认保存成功再离开。

## 开发和测试

在仓库根目录激活 Python 虚拟环境，按本地启动步骤安装依赖，并执行一次 `npm ci` 安装协作服务依赖。运行 `npm run check` 会依次执行后端、协作服务和前端测试，再构建生产前端。任一步失败都会中止检查。

### 维护文档与剧组功能

- 仪表盘和剧组详情共用 [文档列表](FrontEnd/src/app/pages/documents/document-list.ts)。三类文档的路由参数、创建字段和回收站接口集中在 [documents.ts](FrontEnd/src/app/pages/service/documents.ts)。旧链接区分大小写，改动后请检查原页面的返回地址。
- [前端请求模块](FrontEnd/src/app/pages/service/api-request.ts) 处理登录信息、JSON 和 HTTP 错误。普通操作用 `apiRequest`。协作编辑器通过 `apiJson` 读取包含冲突快照的响应，再交给各自的会话处理。切换文档时要取消旧请求。
- [后端文档模块](server/api/documents.py) 统一列表查询和剧组角色。权限以文档所属剧组的成员记录为准。调整筛选时，可用 [多剧组测试](tests/test_document_lists.py) 检查角色隔离。
- 剧组详情和管理共用 [需求表格](FrontEnd/src/app/pages/team/team-requirements.ts)。人才、物品的接口字段与单位映射在 [requirements.ts](FrontEnd/src/app/pages/team/requirements.ts)。

### 单独运行检查

接口通过 Flask 蓝图注册到 `server/app.py`。数据库操作复用 `from server.SQL import sql` 提供的连接池，使用参数绑定。多条关联写入请放在 `with sql.transaction() as cursor` 中，发生异常时自动回滚。

```sh
python -m unittest discover -s tests
npm --prefix FrontEnd test -- --watch=false
npm --prefix FrontEnd run build
npm run test:editor
```

## 开源许可证

Storyline 的原创代码（包括前端、Flask API 和协作服务）采用 [GNU 通用公共许可证第 3 版](LICENSE)（`GPL-3.0-only`，仅限第 3 版）。

你可以使用、修改和商用这些代码。对外分发修改版时，须保留版权和许可声明，注明修改及日期，并按 GPLv3 授权整个衍生作品。分发编译版时，还须按许可证第 6 条向接收者提供对应源码或获取源码的方式。

仅使用 Storyline 创作剧本、分镜等作品，无需按 GPLv3 公开这些作品。第三方代码和资源仍遵循各自的许可，包括 PrimeTek 的 [Sakai 前端模板（MIT）](FrontEnd/LICENSE.md)。
