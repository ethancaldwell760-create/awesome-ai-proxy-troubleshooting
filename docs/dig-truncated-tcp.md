# dig 提示 Truncated, retrying in TCP 后超时，如何定位 DNS 故障？

这行提示说明 UDP 回包带有截断标志，dig 随后尝试用 TCP 取完整答案。要定位超时，先把两次传输拆开。即使普通 A 查询成功，较大的响应也可能触发不同路径。

## 固定解析器和查询类型

在安装了 BIND dig 的终端执行。将示例回环地址换成实际使用且允许查询的 DNS 服务器地址，将域名和类型换成原故障请求。示例只覆盖传统 DNS 的 53 端口，目标网络待测。

```bash
server=127.0.0.1
name=chatgpt.com.
kind=A
dig -r "@$server" "$name" "$kind" +notcp +ignore +time=3 +tries=1
dig -r "@$server" "$name" "$kind" +tcp +time=3 +tries=1
```

`-r` 跳过个人 dig 配置。按 [BIND dig 手册](https://bind9.readthedocs.io/en/stable/manpages.html)，`+ignore` 让第一条保留截断的 UDP 响应，第二条直接使用 TCP。保留完整头部，记录 `flags`、`status` 和 `SERVER`，不要只看地址列表。

## 根据两次结果决定下一步

| UDP 观察 | TCP 观察 | 下一步 |
| --- | --- | --- |
| 有 `tc` | 超时或拒绝连接 | 查本地转发器是否监听 TCP 53，再核对网络策略是否同时允许两种传输。单次超时无法确定拦截位置。 |
| 有 `tc` | 收到完整响应 | 检查响应状态和答案。若为 SERVFAIL，继续查解析器日志。若答案正常，复跑原命令检查自动重试。 |
| 无回包 | 收到响应 | 查 UDP 路径。没有收到截断标志，不能据此认定发生了自动重试。 |
| 无 `tc` 且答案完整 | 超时 | 本次 UDP 查询无需回退。保留原故障的域名、记录类型和 EDNS 参数再复核。 |

如果开启 TUN 或 DNS 劫持，核对客户端日志中实际处理请求的解析器。浏览器使用加密 DNS 时，还需分别检查其设置。向维护者报告时注明测试时间、传输方式和状态，隐去内网地址及私有域名。

推广披露：通过[烤肉云注册链接](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)注册或购买，我可能获得佣金。
