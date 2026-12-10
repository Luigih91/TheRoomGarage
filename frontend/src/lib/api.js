import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const fetchArticles = (params = {}) =>
  axios.get(`${API}/articles`, { params }).then((r) => r.data.articles);

export const fetchTicker = () =>
  axios.get(`${API}/ticker`).then((r) => r.data.items);

export const subscribeNewsletter = (email, consent) =>
  axios.post(`${API}/newsletter/subscribe`, { email, consent });

export const fetchArticle = (slug) =>
  axios.get(`${API}/articles/${slug}`).then((r) => r.data);

export const fetchAuthor = (slug) =>
  axios.get(`${API}/authors/${slug}`).then((r) => r.data);

export const fetchAuthors = () =>
  axios.get(`${API}/authors`).then((r) => r.data.authors);

export const fetchPodcastEpisodes = () =>
  axios.get(`${API}/podcast/episodes`).then((r) => r.data.episodes);

export const fetchChampionships = () =>
  axios.get(`${API}/championships`).then((r) => r.data.championships);

export const fetchChampionship = (slug) =>
  axios.get(`${API}/championships/${slug}`).then((r) => r.data);

export const fetchRace = (round) =>
  axios.get(`${API}/f1/races/${round}`).then((r) => r.data);

export const fetchSeason = (year) =>
  axios.get(`${API}/f1/season/${year}`).then((r) => r.data);
