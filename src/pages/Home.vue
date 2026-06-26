<template>
  <div class="home-landing">
    <section class="landing-hero">
      <div class="landing-container landing-hero-grid">
        <div class="landing-hero-copy">
          <div class="hero-kicker-row">
            <div class="pill">Limited Time Offer</div>
            <div class="hero-live-badge">
              <span class="hero-live-dot"></span>
              Live catalog
            </div>
          </div>
          <h1 class="landing-title">Best Quality,<br />Best Price</h1>
          <p class="landing-subtitle">
            Experience the next generation of retail. Curated collections with unmatched durability and competitive pricing tailored for the modern lifestyle.
          </p>
          <div class="landing-actions">
            <RouterLink class="btn btn-primary" to="/products">Shop Now</RouterLink>
            <RouterLink class="btn btn-ghost" to="/products">View Deals</RouterLink>
          </div>
          <div class="hero-mini-stats">
            <div>
              <strong>{{ products.length }}</strong>
              <span>Live products</span>
            </div>
            <div>
              <strong>{{ categories.length }}</strong>
              <span>Collections</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Shopping access</span>
            </div>
          </div>
        </div>

        <div class="landing-hero-media" aria-hidden="true">
          <div class="landing-media-card" :style="heroMediaStyle">
            <div class="landing-media-overlay">
              <span class="landing-media-kicker">{{ heroCategoryName }}</span>
              <strong>{{ heroProduct?.name || 'New arrivals' }}</strong>
              <small>{{ heroProduct?.description || 'Explore the newest product drops.' }}</small>
            </div>
          </div>
          <div class="landing-media-bg" />
        </div>
      </div>
    </section>

    <section v-if="auth.isAuthenticated" class="welcome-strip" aria-label="Welcome back">
      <div class="landing-container">
        <div class="welcome-card">
          <button class="welcome-avatar" type="button" :aria-label="`Signed in as ${displayName}`">
            <img v-if="avatarSrc" :src="avatarSrc" alt="" />
            <span v-else>{{ avatarInitials }}</span>
          </button>
          <div class="welcome-copy">
            <strong>Welcome back, {{ displayName }}!</strong>
            <p>Continue where you left off. Your cart, wishlist, and orders are ready.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="landing-section landing-section-categories">
      <div class="landing-container">
        <div class="section-head">
          <div>
            <p class="section-eyebrow">Browse by collection</p>
            <h2 class="section-title">Featured Categories</h2>
          </div>
          <RouterLink class="section-link" to="/products">
            View All <span class="material-symbols-outlined">arrow_forward</span>
          </RouterLink>
        </div>

        <div class="categories-grid">
          <RouterLink
            v-for="category in featuredCategories"
            :key="category.id"
            class="cat"
            :class="categoryClass(category)"
            :to="{ name: 'products', query: { category_id: category.id } }"
            :style="categoryStyle(category)"
            :aria-label="category.name"
          >
            <div class="cat-overlay">
              <h3>{{ category.name }}</h3>
              <p>{{ category.description || `Browse ${category.products_count || 0} live products from this collection.` }}</p>
              <span class="cat-tag">{{ category.products_count || 0 }} Items</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="landing-section landing-section-arrivals">
      <div class="landing-container">
        <div class="section-head section-head-row">
          <div>
            <p class="section-eyebrow">Fresh drops</p>
            <h2 class="section-title">New Arrivals</h2>
            <p class="section-subtitle">The latest drops from the live catalog, updated from the backend.</p>
          </div>
          <div class="carousel-arrows" aria-hidden="true">
            <button class="arrow-btn" type="button">
              <span class="material-symbols-outlined">chevron_left</span>
            </button>
            <button class="arrow-btn" type="button">
              <span class="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>

        <div class="product-grid">
          <ProductCard v-for="product in arrivalProducts" :key="product.id" :product="product" />
        </div>
      </div>
    </section>

    <section class="landing-section landing-section-cta">
      <div class="landing-container">
        <div class="cta-card">
          <div class="cta-copy">
            <h2>Join the Ecosystem</h2>
            <p>
              Create an account today to receive early access to new collections and a 15% discount on your first order.
            </p>
            <div class="cta-form">
              <input type="email" placeholder="Enter your email" />
              <button type="button">Subscribe</button>
            </div>
          </div>
          <div class="cta-visual" aria-hidden="true">
            <div class="cta-visual-card">
              <span>Members save more</span>
              <strong>Fresh drops. Better prices.</strong>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer class="landing-footer">
      <div class="landing-container">
        <div class="footer-grid">
          <div>
            <div class="footer-brand">GenShop</div>
            <p class="footer-muted">
              The premium destination for curated e-commerce experiences. We bridge the gap between quality manufacturing and global accessibility.
            </p>
            <div class="footer-social">
              <a href="#" aria-label="Public">
                <span class="material-symbols-outlined">public</span>
              </a>
              <a href="#" aria-label="Email">
                <span class="material-symbols-outlined">alternate_email</span>
              </a>
              <a href="#" aria-label="Share">
                <span class="material-symbols-outlined">share</span>
              </a>
            </div>
          </div>

          <div>
            <div class="footer-title">Company</div>
            <a class="footer-link" href="#">About Us</a>
            <a class="footer-link" href="#">Contact</a>
            <a class="footer-link" href="#">Careers</a>
            <a class="footer-link" href="#">Sustainability</a>
          </div>

          <div>
            <div class="footer-title">Customer Service</div>
            <a class="footer-link" href="#">Shipping Info</a>
            <a class="footer-link" href="#">Terms of Service</a>
            <a class="footer-link" href="#">Privacy Policy</a>
            <a class="footer-link" href="#">Refund Policy</a>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2024 GenShop. All rights reserved.</span>
          <div class="footer-payments" aria-hidden="true">
            <img
              alt="Payment methods"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHPlnOliViBR8WZeA6nd6BznjrwZPtt0AB1I0O2uisbdLY8Gw_qIumcy-gzfYuvs47A_MzNMqRR2nMpW7URbd7c6mO5QMORY7MdsySsTwM7xthRoe1q3liyuOCW75PciLO-6R_X2qrfLGcPEiyIaEvc1FwsoPzSb0S7gYLPSzp0tY167KzWH7CnHCQ1U_bg4jFEw09gb8MpnKpX2H72i_svJOn2_ADYjny25wN2rfENhBtQB49uvXwDdMGNjcyCZM2gjECqW2SggA"
            />
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { onMounted, ref } from 'vue';
import api from '../services/api';
import ProductCard from '../components/ProductCard.vue';
import { useAuthStore } from '../stores/auth';

const products = ref([]);
const categories = ref([]);
const auth = useAuthStore();

function getImage(product) {
  return product?.image || product?.images?.[0]?.path || '';
}

function getCategoryName(product) {
  return product?.category?.name || product?.category?.title || product?.category || 'Featured';
}

function categoryStyle(category) {
  const preview = products.value.find((product) => Number(product.category_id) === Number(category.id));
  const image = getImage(preview);
  const fallbackGradients = [
    'linear-gradient(135deg, #0f1f38, #173a8f)',
    'linear-gradient(135deg, #13201f, #16523f)',
    'linear-gradient(135deg, #322313, #80541e)',
    'linear-gradient(135deg, #1d2434, #5a6b8a)',
  ];
  return {
    backgroundImage: image
      ? `linear-gradient(180deg, rgba(9, 16, 30, 0.06), rgba(9, 16, 30, 0.56)), url(${image})`
      : fallbackGradients[(category.id - 1) % fallbackGradients.length],
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

function categoryClass(category) {
  return `cat-${((category.id - 1) % 4) + 1}`;
}

const displayName = computed(() => auth.user?.name?.split(' ')?.[0] || 'Alex');
const avatarSrc = computed(() => auth.user?.avatar || auth.user?.image || auth.user?.photo || '');
const avatarInitials = computed(() => {
  const name = auth.user?.name || 'User';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
});

const heroProduct = computed(() => products.value[0] || null);
const heroCategoryName = computed(() => getCategoryName(heroProduct.value));
const arrivalProducts = computed(() => products.value.slice(0, 4));
const featuredCategories = computed(() => categories.value.slice(0, 4));
const heroMediaStyle = computed(() => {
  const image = getImage(heroProduct.value);
  return {
    backgroundImage: image
      ? `linear-gradient(180deg, rgba(9, 16, 30, 0.08), rgba(9, 16, 30, 0.38)), url(${image})`
      : 'linear-gradient(180deg, #101f22, #0c1118 42%, #e7eaee 100%)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
});

onMounted(async () => {
  const [productResponse, categoryResponse] = await Promise.all([api.get('/products'), api.get('/categories')]);
  const productList = productResponse.data.data || productResponse.data;
  const categoryList = categoryResponse.data;
  products.value = Array.isArray(productList) ? productList : [];
  categories.value = Array.isArray(categoryList) ? categoryList : [];
});
</script>
