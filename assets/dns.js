(()=>{
  const el=id=>document.getElementById(id)
  const sample=(status,flags,kind,answers,auth)=>[
    ';; ->>HEADER<<- opcode: QUERY, status: '+status+', id: 42',
    ';; flags: qr rd ra'+flags+'; QUERY: 1, ANSWER: '+answers.length+', AUTHORITY: '+(auth?1:0)+', ADDITIONAL: 0',
    ';; QUESTION SECTION:', ';app.example. IN '+kind,
    ...(answers.length?[';; ANSWER SECTION:',...answers]:[]),
    ...(auth?[';; AUTHORITY SECTION:','example. 60 IN SOA ns.example. hostmaster.example. 1 3600 600 86400 60']:[])
  ].join('\n')
  const samples={
    ttl:sample('NOERROR','','A',['app.example. 300 IN CNAME edge.example.','edge.example. 30 IN A 192.0.2.8'],false),
    empty:sample('NOERROR','','AAAA',[],true),
    nx:sample('NXDOMAIN','','A',[],true),
    tc:sample('NOERROR',' tc','A',[],false)
  }
  function read(s){
    const basic=(title,detail,url='codes.html')=>['',title,detail,'',url]
    if(!s.trim())return basic('等待查询结果','请粘贴一次完整输出，或点击上方模拟示例。')
    if(s.length>32768)return basic('输入过长','请仅保留一次查询，长度不超过 32,768 个字符。')
    if(/:\/\/|authorization\s*:|cookie\s*:|token\s*=|password\s*=/i.test(s))return basic('请移除链接或凭据','已停止解读。只粘贴脱敏的 dig 结果。')
    const lines=s.split(/\r?\n/).map(x=>x.trim())
    const heads=lines.filter(x=>/^;;\s*->>HEADER<<-/i.test(x))
    if((s.match(/;;\s*->>HEADER<<-/gi)||[]).length>1)return basic('检测到多次响应','请只保留一段 HEADER 及对应记录。出现 TCP 重试时，把两次传输分开判断。','dig-truncated-tcp.html')
    if(!heads.length&&/timed out|no servers could be reached/i.test(s))return basic('未收到有效响应','核对当前允许使用的解析器及网络连接。超时本身不能证明域名不存在。','diagnose.html')
    const status=(heads[0]||'').match(/\bstatus:\s*([A-Z0-9]{1,24})\b/i)?.[1]?.toUpperCase()
    const flagLine=lines.find(x=>/^;;\s*flags:/i.test(x))||''
    const flags=(flagLine.match(/flags:\s*([^;]*)/i)?.[1]||'').toLowerCase().split(/\s+/)
    const count=flagLine.match(/\bANSWER:\s*(\d+)/i)?.[1]
    if(!status||!flags.includes('qr')||!count)return basic('缺少完整响应头','去掉 +short，保留 HEADER 和 flags 行。单看空白无法确定名称是否存在。','dig-empty-answer.html')
    let part='',type='',soa=false
    const records=[]
    for(const line of lines){
      const section=line.match(/^;;\s*([A-Z]+) SECTION:/i)
      if(section){part=section[1].toUpperCase();continue}
      if(part==='QUESTION'&&/^;[^;]/.test(line))type=line.match(/\sIN\s+([A-Z0-9]{1,16})\s*$/i)?.[1]?.toUpperCase()||''
      if(!line||line.startsWith(';'))continue
      const m=line.match(/^\S+\s+(\d{1,10})\s+IN\s+([A-Z0-9]{1,16})\s+.+$/i)
      if(m&&part==='AUTHORITY'&&m[2].toUpperCase()==='SOA')soa=true
      if(m&&part==='ANSWER')records.push([m[2].toUpperCase(),+m[1]])
    }
    const fact=[status,type,'ANSWER '+count,flags.includes('tc')?'TC=1':''].filter(Boolean).join(' · ')
    const ttl=records.slice(0,6).map(([k,n])=>k+' '+n+' 秒').join(' / ')
    const result=(title,detail,url='codes.html')=>[fact,title,detail,ttl?'回答区 TTL（最多六条）　'+ttl:'',url]
    if(flags.includes('tc'))return result('收到截断响应','当前回答可能不完整。使用同一解析器、查询名与类型，单独检查 TCP 响应后再判断。','dig-truncated-tcp.html')
    if(status==='NXDOMAIN')return result('解析器报告名称不存在','核对完整查询名、搜索后缀与当前解析器。如果存在 CNAME，还要检查最终目标。','dig-empty-answer.html')
    if(status==='SERVFAIL')return result('解析器未能完成查询','保留错误时间和响应信息。仅凭 SERVFAIL 不能确定上游故障或 DNSSEC 原因。')
    if(status==='REFUSED')return result('解析器拒绝本次查询','核实查询权限、网络策略与所用的 DNS 服务器。')
    if(status!=='NOERROR')return result('需要核对响应状态','请根据响应码查看详细含义。')
    if(+count!==records.length)return result('回答区记录不完整','响应头中的数量与可识别记录不一致。请保留 ANSWER SECTION，使用默认的十进制 TTL 格式。')
    if(!records.length)return result(soa?'未返回所查类型的记录':'没有直接答案',soa?'状态为 NOERROR，回答为空且权威区含 SOA，符合该类型无数据的常见情况。请分别对照 A 与 AAAA。':'检查权威区是否是 NS 转介，以及是否缺少记录段。不能仅据此判定名称不存在。','dig-empty-answer.html')
    if(!type)return result('已读取回答，缺少查询类型','保留 QUESTION SECTION，才能判断是否包含所查类型。')
    if(!records.some(([k])=>k===type))return result('回答中未见所查类型','如只有 CNAME，需继续核对其目标和查询类型。','dig-empty-answer.html')
    if(type!=='CNAME'&&records.some(([k])=>k==='CNAME'))return result('别名与目标记录分别缓存','修改目标地址时关注目标记录的 TTL，修改指向关系时关注 CNAME。两个时间不能相加。','dig-cname-a-ttl.html')
    return result('回答区含有所查类型','确认记录值符合预期。若设备间结果不同，请核对完整名称、记录类型和实际解析器。','guide.html')
  }
  function render(example=false){
    const [f,t,d,ttl,url]=read(el('raw').value)
    el('fact').textContent=(example?'模拟示例':'本地解析')+(f?' · '+f:'')
    el('out').textContent=t;el('detail').textContent=d;el('times').textContent=ttl
    el('more').href=url;el('more').textContent=({'codes.html':'查看 DNS 状态码','dig-empty-answer.html':'排查空回答','guide.html':'双设备对照','dig-cname-a-ttl.html':'查看 TTL 示例','diagnose.html':'分步诊断','dig-truncated-tcp.html':'对照 UDP 和 TCP'})[url]+' →'
  }
  for(const b of document.querySelectorAll('[data-sample]'))b.onclick=()=>{el('raw').value=samples[b.dataset.sample];render(true)}
  el('run').onclick=()=>render()
  el('raw').oninput=()=>{el('fact').textContent='本地解析';el('out').textContent='输入已变更';el('detail').textContent='点击「解读结果」重新判断。';el('times').textContent='';el('more').href='codes.html';el('more').textContent='查看 DNS 状态码 →'}
  el('reset').onclick=()=>{el('raw').value='';render();el('raw').focus()}
})()
