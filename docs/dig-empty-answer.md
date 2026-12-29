# dig +short 没有输出，域名就不存在吗？

查 A 记录能看到地址，换成 AAAA 却只剩一行空白。这时先别改 DNS。一个名字可以有 IPv4 地址，却没有 IPv6 地址。`+short` 省略了判断原因所需的响应头，单看空白无法区分「缺少这种记录」和「名字不存在」。

## 用同一台解析器查两次

适用于装有 BIND dig 的 macOS 或 Linux。下面使用本机回环地址作占位。把 `server` 改成当前网络允许使用的 DNS 服务器 IP。内网名称只交给获准的内网解析器。示例域名不保证复现空回答。

```bash
server=127.0.0.1
name=example.com.
for kind in A AAAA; do
  printf '\n--- %s ---\n' "$kind"
  dig "@$server" "$name" "$kind" +nosearch +noshort \
    +noall +comments +question +answer +authority +stats +time=3 +tries=1
done
```

末尾的点固定完整名称。先核对两次的 `QUESTION` 和 `SERVER`，再读 `status`、`ANSWER` 与 `AUTHORITY`。如果有 `tc` 标志，先[取回完整响应](dig-truncated-tcp.md)再判断。

## 一组容易误读的结果

下面是简化的模拟记录。第二次查询没有地址，但解析器返回了正常响应，并在权威区给出了 SOA 记录。

```text
A     status: NOERROR, ANSWER: 1
      example.com.  60  IN  A  192.0.2.10
AAAA  status: NOERROR, ANSWER: 0
      AUTHORITY: example.com.  60  IN  SOA  ...
```

这组结果符合 **AAAA 查询的 NODATA**。你不会在 `status` 里看到 NODATA 这个词。它描述的是名字存在、所查类型没有数据的情况。若客户端只能使用 IPv6，下一步应核对服务是否提供 IPv6 地址，以及客户端实际请求了哪种记录。

| 看到什么 | 如何处理 |
| --- | --- |
| NOERROR，答案为空，权威区有 SOA | 在没有别名的简单场景下，符合 NODATA。核对所需记录类型。 |
| NXDOMAIN | 解析器报告名字不存在。先检查拼写和网络环境。若有 CNAME，检查别名链末端的目标名称。 |
| NOERROR，答案为空，权威区只有 NS | 可能是转介。确认所用服务器是否为可用的递归解析器，暂时不能断言缺少记录。 |
| SERVFAIL 或 REFUSED | 前者表示服务器处理失败，后者表示拒绝查询。分别向管理员核对解析器状态或查询权限。 |
| 超时，未收到 DNS 响应 | 核对服务器地址与网络可达性。超时没有提供域名是否存在的证据。 |

## 常见问题

**ANSWER 大于 0，为什么仍找不到 IPv6 地址？** 答案里可能只有 CNAME。沿着别名看最后一条记录，确认有没有 AAAA。记录条数不能代替记录类型。

**刚补了记录，为什么还是空白？** 递归解析器可能缓存了之前的否定结果。记录查询时间和否定响应中 SOA 的剩余 TTL，等缓存到期后向同一台解析器复查。清空浏览器缓存无法移除上游缓存。

**dig 查到了，应用却报错怎么办？** 先核对应用使用的解析器和完整名称。若只在短名称下失败，继续[检查搜索后缀](dig-search-suffix.md)。公开求助前替换内部主机名、服务器地址和 SOA 中的标识。

验证范围：示例使用本地模拟 DNS 响应，真实网络及客户端解析路径待测。

## 解析恢复后，怎样复测应用？

如果域名确实没有所需类型的记录，换线路也不能补上这条记录。等解析器返回预期地址后，若应用仍然超时，可以先核对应用使用的解析器，再用同一请求对比不同出口。

[烤肉云注册入口（可选连接测试参考）](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买，我可能获得推广收益。

参考：[BIND 9 dig 手册](https://bind9.readthedocs.io/en/stable/manpages.html#dig-dns-lookup-utility) · [RFC 2308 第 2 节](https://www.rfc-editor.org/rfc/rfc2308.html#section-2) · [否定响应的缓存时间](https://www.rfc-editor.org/rfc/rfc2308.html#section-5)
