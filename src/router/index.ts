import { createRouter, createWebHashHistory } from 'vue-router'

// GitHub Pages has no server-side fallback to index.html, so routes live in the URL hash.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue') },
    { path: '/local', name: 'match', component: () => import('@/pages/MatchPage.vue') },
    {
      path: '/local/cards',
      name: 'match-cards',
      component: () => import('@/pages/CardsPage.vue'),
    },
    { path: '/cards', name: 'cards', component: () => import('@/pages/CardsPage.vue') },
    {
      path: '/multiplayer',
      name: 'multiplayer',
      component: () => import('@/pages/MultiplayerPage.vue'),
    },
    {
      path: '/tutorial',
      component: () => import('@/pages/TutorialPage.vue'),
      children: [
        { path: '', name: 'tutorial-match', component: () => import('@/pages/MatchPage.vue') },
        { path: 'cards', name: 'tutorial-cards', component: () => import('@/pages/CardsPage.vue') },
      ],
    },
    {
      // The room page stays open, and so connected, while its players switch between both pages.
      path: '/room/:roomId([a-z0-9]+)',
      component: () => import('@/pages/RoomPage.vue'),
      children: [
        { path: '', name: 'room-match', component: () => import('@/pages/MatchPage.vue') },
        { path: 'cards', name: 'room-cards', component: () => import('@/pages/CardsPage.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})

export default router
