import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * 冒烟测试：确保首页能在无 DOM、无 localStorage 的环境下完成首次渲染。
 * 目的是尽早发现"白屏"级别的运行时错误（未定义属性、条件分支崩溃等）。
 */
describe('App 首次渲染', () => {
  const html = renderToString(React.createElement(App));

  it('渲染出品牌、三种模式与生成按钮', () => {
    expect(html).toContain('Literature Reading &amp; Comparative Reading Guide');
    expect(html).toContain('整部作品总体阅读');
    expect(html).toContain('具体篇章细读');
    expect(html).toContain('比较阅读');
    expect(html).toContain('生成阅读指南');
  });

  it('包含一键体验入口与空状态引导', () => {
    expect(html).toContain('一键体验整部作品');
    expect(html).toContain('体验细读');
    expect(html).toContain('导出 Markdown');
  });

  it('在渲染阶段不声称已联网', () => {
    expect(html).not.toContain('已联网检索');
  });
});
