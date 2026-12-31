# Awesome AI Proxy Troubleshooting

一份面向 **AI 访问与常见代理客户端** 的结构化排障索引与选型参考笔记，重点整理客户端订阅导入、本地端口与规则冲突、常见 HTTP/网络报错，以及不同使用场景下的线路排查思路。
# Awesome AI Proxy Troubleshooting

一份面向 **AI 访问与常见代理客户端** 的结构化排障索引与选型参考笔记，重点整理 Clash Verge Rev 等客户端的订阅导入、混合端口占用、规则命中异常、常见 HTTP/网络报错，以及不同使用场景下的线路排查与选型思路。

> **说明与声明**：本仓库内容基于日常网络调试与个人实测整理，涉及的具体服务或套餐说明包含推广合作（AFF）信息，非任何服务商官方渠道。使用相关网络工具与服务时，请遵守当地法律法规及目标平台使用条款。

---

## 目录

- [高频问题速查](#高频问题速查)
- [客户端与订阅排障索引](#客户端与订阅排障索引)
- [AI 访问与请求报错排查](#ai-访问与请求报错排查)
- [线路选型与烤肉云接入参考](#线路选型与烤肉云接入参考)
- [相关仓库与补充资源](#相关仓库与补充资源)

---

## 高频问题速查

| 常见现象 | 最常见原因 | 第一步排查动作 |
| :--- | :--- | :--- |
| 订阅链接导入失败或更新报错 | 订阅地址失效、客户端解析或格式兼容问题、本地代理/网络阻断 | 先检查订阅链接可达性与客户端日志报错，再核对订阅格式与更新状态 |
| 网页能打开，但发消息超时或报 `403` / `429` | 出口 IP 地区/风控限制、分流规则未命中代理、请求频率或会话状态触发限制 | 核对实际出口节点与规则命中记录，对比直连/代理响应并控制测试频次 |
| 浏览器能访问，终端 `curl` 返回 `HTTP 000` | 终端未走代理或代理环境变量异常、混合端口被占用、连接未建立 | 检查终端代理设置、本地监听端口状态以及 `curl` 的 `CONNECT` 阶段与退出码 |
| 订阅更新后自定义规则失效 | 更新覆盖或规则顺序变化、分流策略未按预期命中出口 | 对照更新前后的规则命中情况与实际出口节点，核查自定义规则位置 |

---

## 客户端与订阅排障索引

- [Clash Verge Rev 订阅导入失败怎么办？](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-subscription-import-failed.md) · 排查 `client error(Connect)`、订阅更新失败及格式兼容问题。
- [Clash Verge Rev 混合端口被占用怎么办？](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-mixed-port-in-use.md) · 查出监听进程，调整端口后验证实际代理请求。
- [Clash Verge Rev 订阅更新后自定义规则失效？](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-rules-after-subscription-update.md) · 对照更新前后的规则命中与实际出口。

---

## AI 访问与请求报错排查

- [浏览器能访问，curl 却返回 HTTP 000？Clash Verge Rev 终端排查](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-curl-http-000.md) · 用 `CONNECT` 状态和退出码定位故障。
- [ChatGPT 网页能打开，但发送消息超时：Clash Verge Rev 排查](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun#2026-clash-verge-rev-排查笔记chatgpt-能打开但发送消息超时怎么办) · 查找失败请求、确认命中规则和实际出口，并用 `curl` 比较首页响应。
- [ChatGPT 发送消息报 403 或 429：Clash Verge Rev 排查指南](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/chatgpt-403-429-clash-verge-rev.md) · 按状态码排查，并核对规则和实际出口。

---

## 线路选型与烤肉云接入参考

排障时如果确认本地客户端端口、规则分流与终端环境均无异常，但仍出现特定地区限制、晚高峰卡顿或连接波动，通常需要结合实际使用场景评估线路表现：

| 使用场景 | 核心关注点 | 常见选型建议 |
| :--- | :--- | :--- |
| 新手体验与基础连通测试 | 上手成本低、订阅导入顺畅、先验证可用性 | 优先用小流量或试用额度验证客户端导入与基础访问，确认符合预期后再决定周期 |
| AI 对话与流式响应场景 | 出口环境稳定性、连接连续性与响应表现 | 结合实际使用的 AI 工具与节点出口做针对性测试，避免盲目高频切换 |
| 桌面端 + 移动端多端切换 | 客户端兼容性、规则同步与日常排障效率 | 保持客户端与规则配置清晰，按实际流量需求选择对应档位 |

### 烤肉云（KaoRou Cloud）测试与接入参考

- **购买前检查与测试流程**：[Clash Verge Rev 订阅推荐：购买前检查与烤肉云测试步骤](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-subscription-buying-guide.md) · 核对订阅格式、套餐条款和导入后的实际表现。
- **接入与试用参考**：如果你正在寻找可用于日常测试与对比的订阅节点方案，可了解 **烤肉云（KaoRou Cloud）** 相关套餐与新用户试用说明（含个人实测整理与推广合作/AFF 链接）：[烤肉云订阅与试用入口](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。建议先完成基础连通与导入测试，再根据自身带宽与使用频率评估长期方案。

---

## 相关仓库与补充资源

- 排障文档与线路测试主仓库：[ethancaldwell760-create/chatgpt-ai-network-kaorouyun](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun)
- 账号其他公开项目：[ethancaldwell760-create Repositories](https://github.com/ethancaldwell760-create?tab=repositories)

---

## 维护说明
- 持续补充客户端配置细节、常见报错排查步骤与实测对照说明。欢迎通过 Issues 反馈补充建议或修正错漏。


## 系统代理与退出后断网

- [Windows 代理服务器设置](https://support.microsoft.com/en-us/windows/experience/connectivity-networking/use-a-proxy-server-in-windows) · 查找手动代理和自动配置脚本。
- [Clash Verge Rev 退出后网页打不开的报告](https://github.com/clash-verge-rev/clash-verge-rev/issues/7250) · 对照退出后代理残留的故障现象。
- [Clash Verge Rev 退出后无法上网？](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-no-internet-after-exit.md) · 检查系统代理、本地端口和单次请求。

[查看烤肉云注册与套餐](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)

通过此链接注册或购买，我可能获得推广收益。


## DNS / TUN 排障

- [Clash Verge Rev TUN 睡眠唤醒后 DNS 异常](https://github.com/ethancaldwell760-create/chatgpt-ai-network-kaorouyun/blob/main/docs/clash-verge-rev-tun-dns-leak-after-sleep.md) · 适用于 macOS 睡眠唤醒后出现解析异常，附 Windows 对照命令。上游复现报告：[Issue #7593](https://github.com/clash-verge-rev/clash-verge-rev/issues/7593)。

[烤肉云注册入口](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。


## DNS 排障补充索引

- [dig 提示 Truncated, retrying in TCP 后超时，如何定位 DNS 故障？](docs/dig-truncated-tcp.md) · 对比 UDP 截断响应与 TCP 查询。

- [dig 能解析完整域名，短主机名却失败？](docs/dig-search-suffix.md) · 对比绝对名称和 DNS 搜索后缀。

- [dig +short 没有输出，域名就不存在吗？](docs/dig-empty-answer.md) · 对照 A 和 AAAA 查询，区分 NODATA、NXDOMAIN 和超时。

- [dig -4 为什么能查到 IPv6 地址？用四次查询分开看传输和记录](docs/dig-transport-vs-record.md) · 分别用 IPv4 和 IPv6 联系解析器，交叉查询 A 与 AAAA 记录。
- [dig 查到两个 TTL，改了 DNS 究竟要等多久？](docs/dig-cname-a-ttl.md) · 按名称和记录类型判断别名、目标地址各自的缓存时间。


## DNS 状态码与查询对照

- [DNS 工具箱](https://ethancaldwell760-create.github.io/awesome-ai-proxy-troubleshooting/)可按现象[分步排查](https://ethancaldwell760-create.github.io/awesome-ai-proxy-troubleshooting/diagnose.html)，也可直接[查询 DNS 状态码](https://ethancaldwell760-create.github.io/awesome-ai-proxy-troubleshooting/codes.html)。
- [dig +short 没有输出](https://ethancaldwell760-create.github.io/awesome-ai-proxy-troubleshooting/dig-empty-answer.html)时，先区分查询超时和空回答。只有部分设备出现问题时，可[逐项对照两台设备的查询条件](https://ethancaldwell760-create.github.io/awesome-ai-proxy-troubleshooting/guide.html)。
