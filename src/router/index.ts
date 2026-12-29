import { createRouter, createWebHashHistory } from 'vue-router'

// GitHub Pages has no server-side fallback to index.html, so routes live in the URL hash.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'match', component: () => import('@/pages/MatchPage.vue') },
    { path: '/cards', name: 'cards', component: () => import('@/pages/CardsPage.vue') },
    { path: '/:pathMatch(.*)*', redirect: { name: 'match' } },
  ],
})

export default router
