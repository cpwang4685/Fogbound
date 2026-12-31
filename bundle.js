'use strict';
const fs = require('node:fs');
const path = require('node:path');

// 1. 从脚本所在文件夹读取入口。CSS 已在 index.html 的 <style> 里。
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const template = read('index.html');

// 2. 按原有顺序把每个本地脚本引用换成脚本正文。
// 这里只匹配本项目使用的普通 script 标签，不处理模块依赖。
const scriptTag = /<script src="([\w./-]+\.js)"><\/script>/g;
const html = template.replace(scriptTag, (_, file) => {
  const code = read(file);
  if (/<\/script\b/i.test(code)) {
    throw new Error(file + ' 中有可能提前结束 script 标签的文本，请先转义。');
  }
  console.log('已内嵌', file);
  return '<script>\n' + code + '\n</script>';
});

// 3. 如果以后新增了外链文件，先提醒开发者，避免误以为已经全部打包。
if (/<(?:script|audio|video|source|img)\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=/i.test(html)) {
  throw new Error('页面仍有外部文件引用，请检查 index.html。');
}
const output = path.join(__dirname, '雾海引航.html');
fs.writeFileSync(output, html, 'utf8');
console.log('已生成', output, Buffer.byteLength(html), '字节');
