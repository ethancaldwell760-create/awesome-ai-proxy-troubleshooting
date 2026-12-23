# dig 能解析完整域名，短主机名却失败？检查 DNS 搜索后缀

公司内网的 AI 网关用完整域名可以访问，脚本里写短名却报找不到主机。先确认两边查询的名字是否相同。dig 默认不使用搜索列表，应用使用的系统解析器可能会补后缀。

**实测状态：待测。** 以下使用保留示例域名。请在可信内网换成获准查询的名称，确认默认解析服务器是内网 DNS，避免把内部名称发给公共解析器。

## 固定记录类型，观察 QUESTION SECTION

```bash
short=gateway
suffix=corp.example
dig -r "$short." A +nosearch
dig -r "$short" A +search +showsearch
dig -r "$short.$suffix." A +nosearch
```

第一条查绝对名称 `gateway.`，第二条按本机搜索列表尝试并显示中间查询，第三条直接查 `gateway.corp.example.`。末尾的点表示名称已完整。`-r` 用来忽略个人 dig 配置文件。如本机版本不支持某个参数，先用 `dig -h` 核对。

## 怎么判断是哪一步出了问题？

1. 逐次记下 SERVER、QUESTION、status 和 ANSWER。若服务器不同，先向同一台获准的内网 DNS 重做对照，在每条 dig 命令中加上同一个 `@服务器地址`。
2. 若第三条有 A 记录，第二条从未查询预期全名，检查 VPN 下发的搜索域。也可以先在应用里填写完整主机名复核，保留原有协议和端口。
3. 若第二条先命中其他后缀，检查搜索域顺序。发送带凭据的请求前确认地址属于预期网关。
4. 若第三条也返回 NXDOMAIN，先核对完整名称和内网区域。若只是超时，先恢复 DNS 可达性。

macOS 的分域解析、应用自带 DNS 或代理端解析都可能与 dig 走不同路径。在 macOS 上可用 `scutil --dns` 查看各解析器的匹配域，再回到原应用复测。公开求助时请替换内部域名和地址，保留查询顺序。

参考 [BIND 9 dig 手册](https://bind9.readthedocs.io/en/stable/manpages.html)。

推广披露：通过[烤肉云注册链接](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)购买服务，我可能获得佣金。
