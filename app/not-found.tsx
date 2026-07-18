import Link from "next/link";
export default function NotFound() { return <section className="page-header"><div className="shell"><p className="eyebrow">404</p><h1 className="page-title">页面不存在</h1><p>这个地址可能已经改变，或者从未存在。</p><p><Link className="button" href="/">返回首页</Link></p></div></section>; }
