'use client';

import { useEffect, useMemo, useState } from 'react';
import { company } from '@/lib/site';
import { products, type Product } from '@/lib/products';

const categoryLinks = [
  { key: 'dog-food', label: 'อาหารสุนัข' },
  { key: 'cat-food', label: 'อาหารแมว' },
  { key: 'dog-daily', label: 'ของใช้สุนัข' },
  { key: 'cat-daily', label: 'ของใช้แมว' },
  { key: 'fish', label: 'ของใช้ปลา' },
];

const price = new Intl.NumberFormat('th-TH');

function formatPrice(value: number) {
  return price.format(value);
}

function ProductCard({ product, onOpen, featured = false }: { product: Product; onOpen: (product: Product) => void; featured?: boolean }) {
  return (
    <button className={`product-card ${featured ? 'product-card--featured' : ''}`} type="button" onClick={() => onOpen(product)} aria-label={`ดูรายละเอียด ${product.name}`}>
      <span className="product-card-image">
        <img src={product.image} alt={product.name} width="720" height="720" loading={featured ? 'eager' : 'lazy'} />
      </span>
      <span className="product-card-body">
        <span className="product-card-brand">{product.brand || 'PAW ROOM selection'}</span>
        <span className="product-card-title">{product.name}</span>
        <span className="product-card-foot">
          <span className="product-card-category">{product.categoryLabel}</span>
          <span className="product-card-price">฿{formatPrice(product.price)}</span>
        </span>
      </span>
    </button>
  );
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const subject = encodeURIComponent(`สอบถามสินค้า ${product.name}`);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า">ปิด</button>
        <div className="dialog-image">
          <img src={product.image} alt={product.name} width="960" height="960" />
        </div>
        <div className="dialog-content">
          <p className="dialog-category">{product.categoryLabel}</p>
          <p className="dialog-brand">{product.brand || 'PAW ROOM selection'}</p>
          <h2 id="product-dialog-title">{product.name}</h2>
          {product.englishName ? <p className="dialog-english">{product.englishName}</p> : null}
          <dl className="dialog-details">
            <div><dt>ราคา</dt><dd>฿{formatPrice(product.price)}</dd></div>
            <div><dt>สี / ขนาด</dt><dd>{product.color || 'สอบถามรายละเอียดกับร้าน'}</dd></div>
            <div><dt>หมวดสินค้า</dt><dd>{product.categoryLabel}</dd></div>
          </dl>
          <p className="dialog-note">สินค้ารายการนี้ใช้สำหรับเดโม สามารถสอบถามสต็อกและรายละเอียดล่าสุดกับร้านได้โดยตรง</p>
          <div className="dialog-actions">
            <a className="button button--primary" href={`tel:${company.phone}`}>โทรหาร้าน</a>
            <a className="button button--quiet" href={`mailto:${company.email}?subject=${subject}`}>ส่งอีเมล</a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PawRoom() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const heroProduct = products.find((product) => product.category === 'dog-food') || products[0];
  const featuredProducts = products.slice(0, 4);

  const visibleProducts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatches = activeCategory === 'all' || product.category === activeCategory;
      const textMatches = !normalized || [product.name, product.englishName, product.brand, product.categoryLabel].join(' ').toLowerCase().includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [activeCategory, searchTerm]);

  const countFor = (key: string) => key === 'all' ? products.length : products.filter((product) => product.category === key).length;

  const chooseCategory = (key: string) => {
    setActiveCategory(key);
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <a className="skip-link" href="#main">ข้ามไปยังเนื้อหา</a>
      <header className="site-header">
        <div className="container nav-inner">
          <a className="wordmark" href="#top" aria-label="PAW ROOM กลับด้านบน"><span>PAW</span><span>ROOM</span></a>
          <nav className="site-nav" aria-label="เมนูหลัก">
            <a href="#catalogue">แคตตาล็อก</a>
            <a href="#how-to-choose">เลือกให้น้อง</a>
            <a href="#contact">ติดต่อร้าน</a>
          </nav>
          <a className="nav-action" href={`tel:${company.phone}`}>คุยกับร้าน</a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1>ของที่น้องใช้ทุกวัน</h1>
              <p className="lead">อาหาร ขนม และของใช้สัตว์เลี้ยง เลือกง่ายสำหรับบ้านที่มีสมาชิกสี่ขา</p>
              <div className="hero-actions">
                <a className="button button--primary" href="#catalogue">ดูของให้น้อง</a>
                <a className="button button--quiet" href={`tel:${company.phone}`}>ถามร้านก่อนเลือก</a>
              </div>
              <ul className="hero-facts" aria-label="ข้อมูลแคตตาล็อก">
                <li><strong>{products.length}</strong><span>รายการในแคตตาล็อก</span></li>
                <li><strong>อุบลฯ</strong><span>จุดติดต่อร้าน</span></li>
              </ul>
            </div>
            <figure className="hero-product">
              <img src={heroProduct.image} alt={heroProduct.name} width="1200" height="1000" fetchPriority="high" />
              <figcaption><strong>{heroProduct.brand || 'PAW ROOM selection'}</strong><span>{heroProduct.name}</span></figcaption>
            </figure>
          </div>
        </section>

        <section className="bento-section" aria-labelledby="bento-title">
          <div className="container">
            <div className="section-head">
              <h2 id="bento-title">เริ่มจากสิ่งที่น้องใช้จริง</h2>
              <p>เลือกตามมื้อ ตามวัย หรือมุมโปรดในบ้าน แล้วค่อยดูรายละเอียดทีละชิ้น</p>
            </div>
            <div className="bento-grid">
              <div className="bento-tile bento-tile--pink">
                <strong>อาหารสุนัข</strong><span>อาหารและขนม</span><button className="bento-link" type="button" onClick={() => chooseCategory('dog-food')}>ดูรายการ</button>
              </div>
              <div className="bento-tile bento-tile--lime">
                <strong>อาหารแมว</strong><span>อาหารเปียกและเม็ด</span><button className="bento-link" type="button" onClick={() => chooseCategory('cat-food')}>ดูรายการ</button>
              </div>
              <div className="bento-tile bento-tile--ink">
                <strong>ของใช้สุนัข</strong><span>ของใช้ประจำวัน</span><button className="bento-link" type="button" onClick={() => chooseCategory('dog-daily')}>ดูรายการ</button>
              </div>
              <div className="bento-tile bento-tile--white">
                <strong>ของใช้แมว</strong><span>ดูแลและของเล่น</span><button className="bento-link" type="button" onClick={() => chooseCategory('cat-daily')}>ดูรายการ</button>
              </div>
            </div>
          </div>
        </section>

        <section className="featured-section" aria-labelledby="featured-title">
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-title">หยิบดูชิ้นเด่นก่อน</h2>
              <p>สินค้าอ้างอิงจริงพร้อมราคาและรูปภาพสำหรับใช้เป็นแคตตาล็อกเดโม</p>
            </div>
            <div className="product-grid product-grid--featured">
              {featuredProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} featured />)}
            </div>
          </div>
        </section>

        <section className="catalogue-section" id="catalogue" aria-labelledby="catalogue-title">
          <div className="container">
            <div className="catalogue-head">
              <div className="section-head">
                <h2 id="catalogue-title">แคตตาล็อกของ PAW ROOM</h2>
                <p>กดที่การ์ดเพื่อดูรายละเอียดและช่องทางสอบถามกับร้าน</p>
              </div>
              <label className="search-field">
                <span>ค้นหาสินค้า</span>
                <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="เช่น อาหารแมว หรือขนม" type="search" />
              </label>
            </div>
            <div className="filter-row" role="group" aria-label="กรองหมวดสินค้า">
              <button className={`filter-button ${activeCategory === 'all' ? 'is-active' : ''}`} type="button" onClick={() => setActiveCategory('all')}>ทั้งหมด <span>{countFor('all')}</span></button>
              {categoryLinks.map((category) => <button key={category.key} className={`filter-button ${activeCategory === category.key ? 'is-active' : ''}`} type="button" onClick={() => setActiveCategory(category.key)}>{category.label} <span>{countFor(category.key)}</span></button>)}
            </div>
            <p className="catalogue-status" role="status">แสดง {visibleProducts.length} รายการ</p>
            <div className="product-grid">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} />)}
            </div>
            {visibleProducts.length === 0 ? <p className="empty-state">ยังไม่พบสินค้าที่ตรงกับคำค้น ลองใช้ชื่อหมวดหรือชื่อแบรนด์สั้นลง</p> : null}
          </div>
        </section>

        <section className="how-section" id="how-to-choose" aria-labelledby="how-title">
          <div className="container how-grid">
            <div className="how-copy">
              <h2 id="how-title">เลือกให้น้องแบบไม่ต้องเดา</h2>
              <p className="lead">เริ่มจากกิจวัตรเดิมของน้อง แล้วดูของที่ช่วยให้มื้อนั้นหรือมุมนั้นง่ายขึ้น</p>
            </div>
            <ol className="how-list">
              <li><strong>ดูมื้อประจำวัน</strong><span>เลือกอาหารและขนมตามชนิดสัตว์เลี้ยงก่อน</span></li>
              <li><strong>ดูขนาดและรส</strong><span>เปิดรายละเอียดเพื่อเช็กข้อมูลของแต่ละรายการ</span></li>
              <li><strong>คุยกับร้าน</strong><span>ส่งชื่อสินค้ามาให้ร้านช่วยเช็กก่อนตัดสินใจ</span></li>
            </ol>
          </div>
        </section>

        <section className="faq-section" aria-labelledby="faq-title">
          <div className="container faq-layout">
            <div className="section-head">
              <h2 id="faq-title">มีคำถามก่อนเลือกไหม?</h2>
              <p>คำตอบสั้น ๆ สำหรับเริ่มดูสินค้าในแคตตาล็อก</p>
            </div>
            <div className="faq-list">
              <details open><summary>เริ่มเลือกจากหมวดไหนดี?</summary><p>ถ้ากำลังหาอาหาร ให้เลือกหมวดอาหารสุนัขหรืออาหารแมวก่อน ถ้าต้องการของใช้ ให้ดูหมวดของใช้ตามชนิดน้อง</p></details>
              <details><summary>ราคาบนเว็บเป็นราคาจริงหรือไม่?</summary><p>ราคาและรูปภาพในหน้านี้ใช้สำหรับเดโมและอ้างอิงรายการสินค้า ควรสอบถามราคาและสต็อกล่าสุดกับร้านโดยตรง</p></details>
              <details><summary>อยากถามรายละเอียดสินค้าได้ทางไหน?</summary><p>กดโทรหาร้านหรือส่งอีเมลจากหน้ารายละเอียดสินค้าได้เลย ร้านจะช่วยเช็กข้อมูลให้ก่อนตัดสินใจ</p></details>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="container contact-grid">
            <div>
              <h2 id="contact-title">อยากให้ร้านช่วยเลือก?</h2>
              <p className="lead">ส่งชื่อสินค้าที่สนใจมาให้ PAW ROOM ช่วยเช็กข้อมูลก่อนสั่งซื้อ</p>
            </div>
            <div className="contact-card">
              <p><strong>{company.thaiName}</strong><span>{company.englishName}</span></p>
              <p><span>{company.address}</span><span>เลขนิติบุคคล {company.registration}</span></p>
              <div className="contact-actions"><a className="button button--primary" href={`tel:${company.phone}`}>{company.phone}</a><a className="button button--quiet" href={`mailto:${company.email}`}>ส่งอีเมล</a></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-statement"><span className="wordmark wordmark--footer"><span>PAW</span><span>ROOM</span></span><p>ของที่น้องใช้ทุกวัน จากร้านในจังหวัดอุบลราชธานี</p></div>
          <div className="footer-links"><a href="#catalogue">ดูสินค้า</a><a href="#how-to-choose">เลือกให้น้อง</a><a href="#contact">ติดต่อร้าน</a></div>
          <p className="footer-note">ข้อมูลสินค้าและรูปภาพอ้างอิงจาก Central Online สำหรับเดโม ควรตรวจสอบกับร้านก่อนใช้งานจริง</p>
        </div>
      </footer>

      {selectedProduct ? <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} /> : null}
    </>
  );
}
