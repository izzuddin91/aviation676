"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaShoppingCart } from "react-icons/fa";
import { useLanguage } from "@/app/context/LanguageContext";
import { fetchProduct } from "../../service/firebase.service";
import styles from "./merchandiseDetail.module.css";

interface ProductData {
  title: string;
  title_thai: string;
  price: number;
  features: string[];
  features_thai: string[];
  images: string[];
  description: string;
  description_thai: string;
  youtubeLink: string;
}

const placeholderVariants = ["Option A", "Option B", "Option C"];

const copy = {
  en: {
    back: "Back to products",
    products: "AVIATION676 / PRODUCTS",
    imageUnavailable: "Image unavailable",
    previousImage: "Previous image",
    nextImage: "Next image",
    chooseImage: "Choose product image",
    showImage: "Show image",
    reviews: "Reviews",
    questionsAnswered: "Answered Questions",
    noRatings: "No customer ratings yet",
    order: "Order via WhatsApp",
    optionPriceRange: "Option price range:",
    from: "From RM -- to RM --",
    share: "SHARE",
    shareProduct: "Share product",
    copied: "Link copied",
    shareFailed: "Unable to share right now",
    saved: "Saved to Wishlist",
    wishlist: "Add to Wishlist",
    ordering: "ORDERING",
    availableOptions: "Available Options",
    placeholderNote: "Option details are placeholders and can be replaced with product-specific data.",
    model: "Model #",
    diameter: "Diameter",
    engine: "Engine Application",
    horsepower: "Horsepower",
    mountingBolts: "Mounting Bolts",
    partNumber: "Part Number",
    price: "Price",
    quantity: "Quantity",
    buy: "Buy",
    toBeAdded: "To be added",
    pending: "Pending",
    addToCart: "Add to Cart",
    subtotal: "Subtotal",
    jumpTo: "JUMP TO",
    overview: "Overview",
    construction: "Construction",
    specifications: "Specifications",
    documents: "Documents",
    qa: "Q&A",
    catalog: "View in Catalog",
    videoNav: "Video",
    constructionPlaceholder: "Construction and material information placeholder. Add verified product details here.",
    engineType: "Engine type",
    maxRpm: "Maximum RPM",
    blades: "Number of blades",
    weight: "System weight",
    finish: "Standard finish",
    specSheet: "Spec sheet",
    manual: "Owner's manual",
    comingSoon: "Coming soon",
    noReviews: "No reviews yet",
    submitReview: "Submit a Review",
    noQuestions: "No questions yet. Product questions will appear here.",
    questionPlaceholder: "Have a question?",
    submit: "Submit",
    catalogPlaceholder: "Catalog link placeholder.",
    catalogComingSoon: "Catalog link coming soon",
    video: "Product video",
    watchOnYouTube: "Watch on YouTube",
    language: "Product page language",
    english: "English",
    thai: "ไทย",
  },
  th: {
    back: "กลับไปหน้าสินค้า",
    products: "AVIATION676 / สินค้า",
    imageUnavailable: "ไม่มีรูปภาพ",
    previousImage: "รูปก่อนหน้า",
    nextImage: "รูปถัดไป",
    chooseImage: "เลือกรูปสินค้า",
    showImage: "แสดงรูปที่",
    reviews: "รีวิว",
    questionsAnswered: "คำถามที่ตอบแล้ว",
    noRatings: "ยังไม่มีคะแนนจากลูกค้า",
    order: "สั่งซื้อผ่าน WhatsApp",
    optionPriceRange: "ช่วงราคาตัวเลือก:",
    from: "เริ่มต้น RM -- ถึง RM --",
    share: "แชร์",
    shareProduct: "แชร์สินค้า",
    copied: "คัดลอกลิงก์แล้ว",
    shareFailed: "ไม่สามารถแชร์ได้ในขณะนี้",
    saved: "บันทึกในรายการโปรดแล้ว",
    wishlist: "เพิ่มในรายการโปรด",
    ordering: "การสั่งซื้อ",
    availableOptions: "ตัวเลือกที่มี",
    placeholderNote: "รายละเอียดตัวเลือกเป็นข้อมูลตัวอย่าง ซึ่งสามารถแทนที่ด้วยข้อมูลสินค้าได้",
    model: "รุ่น #",
    diameter: "เส้นผ่านศูนย์กลาง",
    engine: "การใช้งานเครื่องยนต์",
    horsepower: "แรงม้า",
    mountingBolts: "สลักยึด",
    partNumber: "หมายเลขชิ้นส่วน",
    price: "ราคา",
    quantity: "จำนวน",
    buy: "ซื้อ",
    toBeAdded: "รอเพิ่มข้อมูล",
    pending: "รอดำเนินการ",
    addToCart: "เพิ่มลงรถเข็น",
    subtotal: "ยอดรวม",
    jumpTo: "ไปที่",
    overview: "ภาพรวม",
    construction: "โครงสร้าง",
    specifications: "ข้อมูลจำเพาะ",
    documents: "เอกสาร",
    qa: "ถาม-ตอบ",
    catalog: "ดูในแค็ตตาล็อก",
    videoNav: "วิดีโอ",
    constructionPlaceholder: "ข้อมูลโครงสร้างและวัสดุเป็นข้อมูลตัวอย่าง โปรดเพิ่มรายละเอียดสินค้าที่ได้รับการยืนยัน",
    engineType: "ประเภทเครื่องยนต์",
    maxRpm: "รอบต่อนาทีสูงสุด",
    blades: "จำนวนใบพัด",
    weight: "น้ำหนักระบบ",
    finish: "พื้นผิวมาตรฐาน",
    specSheet: "เอกสารข้อมูลจำเพาะ",
    manual: "คู่มือผู้ใช้",
    comingSoon: "เร็วๆ นี้",
    noReviews: "ยังไม่มีรีวิว",
    submitReview: "ส่งรีวิว",
    noQuestions: "ยังไม่มีคำถาม คำถามเกี่ยวกับสินค้าจะแสดงที่นี่",
    questionPlaceholder: "มีคำถามหรือไม่?",
    submit: "ส่ง",
    catalogPlaceholder: "พื้นที่สำหรับลิงก์แค็ตตาล็อก",
    catalogComingSoon: "ลิงก์แค็ตตาล็อกเร็วๆ นี้",
    video: "วิดีโอสินค้า",
    watchOnYouTube: "รับชมบน YouTube",
    language: "ภาษาของหน้าสินค้า",
    english: "English",
    thai: "ไทย",
  },
} as const;

function getYouTubeVideoId(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] || null;
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      videoId = url.searchParams.get("v");
      if (!videoId) {
        videoId = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1] || null;
      }
    }

    return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

const ProductPage: React.FC = () => {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const text = copy[language];
  const { merchandiseId } = useParams();
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [quantities, setQuantities] = useState([1, 1, 1]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    const id = Array.isArray(merchandiseId) ? merchandiseId[0] : merchandiseId;
    if (!id) return;

    const loadProduct = async () => {
      const product = await fetchProduct(id);
      if (product) setProductData(product);
    };

    loadProduct();
  }, [merchandiseId]);

  const handleAddToCart = () => {
    const currentTitle = language === "th"
      ? productData?.title_thai || productData?.title
      : productData?.title;
    const message = language === "th"
      ? `สวัสดี ฉันต้องการสั่งซื้อ:\n- สินค้า: ${currentTitle || "ไม่ทราบชื่อ"}`
      : `Hello, I would like to order:\n- Product: ${currentTitle || "Unknown"}`;
    const whatsappLink = `https://wa.me/60132711668?text=${encodeURIComponent(message)}`;
    window.open(whatsappLink, "_blank");
  };

  const handleAddVariantToCart = (index: number) => {
    const quantity = quantities[index] || 1;
    setCartSubtotal((subtotal) => subtotal + Number(productData?.price || 0) * quantity);
  };

  const handleShare = async () => {
    if (!productData) return;

    try {
      if (navigator.share) {
        const currentTitle = language === "th"
          ? productData.title_thai || productData.title
          : productData.title;
        await navigator.share({ title: currentTitle, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage(text.copied);
      }
    } catch {
      setShareMessage(text.shareFailed);
    }
  };

  const changeImage = (direction: 1 | -1) => {
    const imageCount = productData?.images.length || 0;
    if (imageCount < 2) return;

    setIsTransitioning(true);
    window.setTimeout(() => {
      setCurrentImage((current) => (current + direction + imageCount) % imageCount);
      setIsTransitioning(false);
    }, 220);
  };

  if (!productData) return <div>Loading...</div>;

  const title = language === "th"
    ? productData.title_thai || productData.title
    : productData.title;
  const description = language === "th"
    ? productData.description_thai || productData.description
    : productData.description;
  const features = language === "th" && productData.features_thai.length > 0
    ? productData.features_thai
    : productData.features;
  const youtubeVideoId = getYouTubeVideoId(productData.youtubeLink);

  return (
    <main className={styles.page}>
      <div className={styles.pageToolbar}>
        <button className={styles.backButton} onClick={() => router.back()}>
          <span aria-hidden="true">←</span> {text.back}
        </button>
        <div className={styles.languageToggle} role="group" aria-label={text.language}>
          <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"}>
            {text.english}
          </button>
          <button type="button" onClick={() => setLanguage("th")} aria-pressed={language === "th"}>
            {text.thai}
          </button>
        </div>
      </div>

      <div className={styles.productGrid}>
        <section className={styles.gallery} aria-label={text.chooseImage}>
          <div className={styles.imageFrame}>
            {productData.images.length > 0 ? (
              <img
                className={`${styles.productImage} ${isTransitioning ? styles.fading : ""}`}
                src={productData.images[currentImage]}
                alt={`${productData.title}, image ${currentImage + 1}`}
              />
            ) : (
              <div className={styles.imagePlaceholder}>{text.imageUnavailable}</div>
            )}
            {productData.images.length > 1 && (
              <>
                <button
                  className={`${styles.carouselButton} ${styles.previous}`}
                  onClick={() => changeImage(-1)}
                  aria-label={text.previousImage}
                >
                  ‹
                </button>
                <button
                  className={`${styles.carouselButton} ${styles.next}`}
                  onClick={() => changeImage(1)}
                  aria-label={text.nextImage}
                >
                  ›
                </button>
              </>
            )}
          </div>
          {productData.images.length > 1 && (
            <div className={styles.thumbnails} aria-label={text.chooseImage}>
              {productData.images.map((image, index) => (
                <button
                  className={`${styles.thumbnail} ${currentImage === index ? styles.activeThumbnail : ""}`}
                  key={`${image}-${index}`}
                  onClick={() => setCurrentImage(index)}
                  aria-label={`${text.showImage} ${index + 1}`}
                  aria-pressed={currentImage === index}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className={styles.summary}>
          <p className={styles.eyebrow}>{text.products}</p>
          <h1 className={styles.title}>{title}</h1>
          <div className={styles.reviewSummary}>
            <span className={styles.starRating} aria-label={text.noRatings}>☆☆☆☆☆</span>
            <a href="#reviews">0 {text.reviews}</a>
            <a href="#qa">0 {text.questionsAnswered}</a>
          </div>
          <div className={styles.purchaseRow}>
            <p className={styles.price}>
              RM {Number(productData.price).toLocaleString(language === "th" ? "th-TH" : "en-MY", { minimumFractionDigits: 2 })}
            </p>
            <button className={styles.orderButton} onClick={handleAddToCart}>
              <FaShoppingCart aria-hidden="true" />
              {text.order}
            </button>
          </div>
          <p className={styles.priceRange}>{text.optionPriceRange} <span>{text.from}</span></p>
          <div className={styles.shareRow}>
          <strong>{text.share}</strong>
          <button type="button" onClick={handleShare}>{text.shareProduct}</button>
            <button type="button" onClick={() => setIsWishlisted((saved) => !saved)}>
            {isWishlisted ? text.saved : text.wishlist}
            </button>
            <span role="status">{shareMessage}</span>
          </div>
        </section>
      </div>

      <section className={styles.variants} id="options">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>{text.ordering}</p>
            <h2>{text.availableOptions}</h2>
          </div>
          <p className={styles.placeholderNote}>{text.placeholderNote}</p>
        </div>
        <div className={styles.tableScroller}>
          <table className={styles.variantTable}>
            <thead>
              <tr>
                <th>{text.model}</th>
                <th>{text.diameter}</th>
                <th>{text.engine}</th>
                <th>{text.horsepower}</th>
                <th>{text.mountingBolts}</th>
                <th>{text.partNumber}</th>
                <th>{text.price}</th>
                <th>{text.quantity}</th>
                <th>{text.buy}</th>
              </tr>
            </thead>
            <tbody>
              {placeholderVariants.map((variant, index) => (
                <tr key={variant}>
                  <td>{variant}</td>
                  <td>{text.toBeAdded}</td>
                  <td>{text.toBeAdded}</td>
                  <td>{text.toBeAdded}</td>
                  <td>{text.toBeAdded}</td>
                  <td>{text.pending}</td>
                  <td>RM {Number(productData.price).toLocaleString(language === "th" ? "th-TH" : "en-MY", { minimumFractionDigits: 2 })}</td>
                  <td>
                    <input
                      aria-label={`${variant} ${text.quantity}`}
                      type="number"
                      min="1"
                      value={quantities[index]}
                      onChange={(event) => {
                        const quantity = Math.max(1, Number(event.target.value) || 1);
                        setQuantities((current) => current.map((value, row) => row === index ? quantity : value));
                      }}
                    />
                  </td>
                  <td>
                    <button className={styles.tableAction} type="button" onClick={() => handleAddVariantToCart(index)}>
                      {text.addToCart}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.subtotal}>{text.subtotal} <strong>RM {cartSubtotal.toFixed(2)}</strong></p>
      </section>

      <nav className={styles.jumpNav} aria-label={text.jumpTo}>
        <strong>{text.jumpTo}</strong>
        <a href="#overview">{text.overview}</a>
        <a href="#construction">{text.construction}</a>
        <a href="#specifications">{text.specifications}</a>
        <a href="#documents">{text.documents}</a>
        <a href="#reviews">{text.reviews}</a>
        <a href="#qa">{text.qa}</a>
        <a href="#catalog">{text.catalog}</a>
        {youtubeVideoId && <a href="#video">{text.videoNav}</a>}
      </nav>

      <div className={styles.productSections}>
        <section className={styles.contentSection} id="overview">
          <h2>{text.overview}</h2>
          <p>{description || (language === "th" ? "พื้นที่สำหรับคำอธิบายสินค้า" : "Product overview placeholder. Add the product description here.")}</p>
        </section>

        <section className={styles.contentSection} id="construction">
          <h2>{text.construction}</h2>
          <p>{text.constructionPlaceholder}</p>
        </section>

        <section className={styles.contentSection} id="specifications">
          <h2>{text.specifications}</h2>
          {features.length > 0 ? (
            <ul className={styles.specificationList}>
              {features.map((feature, index) => <li key={`${feature}-${index}`}>{feature}</li>)}
            </ul>
          ) : (
            <dl className={styles.specificationList}>
              <div><dt>{text.engineType}</dt><dd>{text.toBeAdded}</dd></div>
              <div><dt>{text.maxRpm}</dt><dd>{text.toBeAdded}</dd></div>
              <div><dt>{text.blades}</dt><dd>{text.toBeAdded}</dd></div>
              <div><dt>{text.weight}</dt><dd>{text.toBeAdded}</dd></div>
              <div><dt>{text.finish}</dt><dd>{text.toBeAdded}</dd></div>
            </dl>
          )}
        </section>

        <section className={styles.contentSection} id="documents">
          <h2>{text.documents}</h2>
          <ul className={styles.documentList}>
            <li>{text.specSheet} <span>{text.comingSoon}</span></li>
            <li>{text.manual} <span>{text.comingSoon}</span></li>
          </ul>
        </section>

        {youtubeVideoId && (
          <section className={styles.contentSection} id="video">
            <h2>{text.video}</h2>
            <div className={styles.videoFrame}>
              <iframe
                src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                title={`${title} - ${text.video}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <a className={styles.videoLink} href={`https://www.youtube.com/watch?v=${youtubeVideoId}`} target="_blank" rel="noopener noreferrer">
              {text.watchOnYouTube}
            </a>
          </section>
        )}

        <section className={styles.contentSection} id="reviews">
          <h2>{text.reviews}</h2>
          <div className={styles.reviewPanel}>
            <div className={styles.reviewStars} aria-label={text.noReviews}>☆☆☆☆☆</div>
            <p>{text.noReviews}</p>
            <button type="button" disabled>{text.submitReview}</button>
          </div>
        </section>

        <section className={styles.contentSection} id="qa">
          <h2>{text.qa}</h2>
          <p>{text.noQuestions}</p>
          <div className={styles.questionForm}>
            <input aria-label={text.questionPlaceholder} placeholder={text.questionPlaceholder} disabled />
            <button type="button" disabled>{text.submit}</button>
          </div>
        </section>

        <section className={styles.contentSection} id="catalog">
          <h2>{text.catalog}</h2>
          <p>{text.catalogPlaceholder}</p>
          <button type="button" disabled>{text.catalogComingSoon}</button>
        </section>
      </div>
    </main>
  );
};

export default ProductPage;
