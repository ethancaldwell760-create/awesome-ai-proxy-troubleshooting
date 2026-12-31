# dig 查到两个 TTL，改了 DNS 究竟要等多久？

同一个查询中，第一行显示 300 秒，第二行却只有 30 秒。**先看改的是哪个名字、哪种记录。** 如果改的是别名指向，要追踪 CNAME。如果别名没动，只改了目标主机的 IPv4 地址，就看目标名的 A 记录。两行的时间不用相加，也不能取最小值当作全网生效时间。

适用于 macOS 或 Linux 上的 BIND dig，讨论递归解析器返回的正向答案。浏览器自己的 DNS、客户端缓存和已建立的连接可能另有状态。

## 从两行答案定位变更

假设运维只把 `edge.example.test.` 的 A 记录从 `192.0.2.27` 改成了 `192.0.2.28`。刚改完，某台电脑仍能看到下面的旧地址。

```text
app.example.test.   300  IN  CNAME  edge.example.test.
edge.example.test.   30  IN  A      192.0.2.27
```

从左到右依次看记录所属名称、TTL 秒数、类、类型和记录值。第一行说明 `app` 指向 `edge`，第二行才是这次变更的对象。可以先在约 30 秒后重查这个解析器，无须等别名的 300 秒也走完。

反过来，若这次改的是 `app` 指向的新目标名，只更新旧目标的 A 记录并不会让客户端切到新目标。此时要盯第一行的记录值。

## 固定同一个解析器，再查两次

把 `server` 换成你实际使用且获准查询的递归解析器 IP，把 `name` 换成你要排查的完整域名，保留末尾的点。示例里的 `127.0.0.1` 需要本机有 DNS 服务，`.test` 仅供演示。

```sh
server=127.0.0.1
name=app.example.test.
for pause in 0 5; do
  sleep "$pause"
  date -u '+%H:%M:%S UTC'
  dig "@$server" "$name" A +noall +comments +answer +ttlid +stats +time=2 +tries=1
done
```

先确认两次 `SERVER`、查询类型和 `status`。在 `NOERROR` 且有对应记录的情况下，用名称和类型配对，别按行号硬比。下面是本机模拟 DNS 服务间隔五秒给出的第二组答案。测试用的是临时 UDP 端口，在 `dig` 后额外指定了 `-p` 和端口号。

```text
app.example.test.   295  IN  CNAME  edge.example.test.
edge.example.test.   25  IN  A      192.0.2.27
```

模拟服务预设了两个倒计时，验证的是命令输出和读法。真实解析器可能预取、刷新，或由不同缓存节点应答。

## 下一次查询该看什么

| 再查时观察到的变化 | 怎么处理 |
|---|---|
| CNAME 指向不变，A 已变成新地址 | 这个解析器已经给出新地址。应用仍连旧地址时，检查应用解析路径和连接复用。 |
| A 的 TTL 回升，地址仍旧 | 记录时间和应答服务器，向负责该域名的人核对变更是否落在正确的名称、类型和解析视图。仅凭 TTL 回升无法识别缓存节点。 |
| 只有 CNAME，缺少目标 A | 先对目标名单独查 A，结合状态和权威区判断。不要把缺失的一行当作 TTL 为 0。 |
| 没有收到响应 | 先查解析器可达性和传输问题。超时没有可供比较的 TTL。 |

## 常见问题

**现在把 TTL 调低，旧缓存能立刻消失吗？** 已缓存的答案仍可能按此前收到的时间保留。做计划内切换时，提前降低将要改动的那组记录的 TTL，给旧缓存留出时间。

**倒计时归零，旧值就一定消失吗？** 更新失败时，配置了过期应答机制的解析器可能暂时继续提供旧数据。还要核对查询结果中的记录值，以及应用下一次实际连接的目标。

如果你需要比较不同网络环境的解析结果，可以选用[烤肉云注册入口](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买，我可能获得推广收益。现有网络即可完成对照，切换网络前后记得单独记录解析器。

## 相关排查

- [dig +short 空白时，如何区分无记录、名称不存在和超时](dig-empty-answer.md)
- [dig 的传输地址族与 A、AAAA 查询有什么区别](dig-transport-vs-record.md)

参考 [BIND dig 手册](https://bind9.readthedocs.io/en/stable/manpages.html#dig-dns-lookup-utility)、[RFC 1035 的记录字段](https://www.rfc-editor.org/rfc/rfc1035.html#section-3.2.1) 和 [RFC 8767 的过期应答说明](https://www.rfc-editor.org/rfc/rfc8767.html)。
