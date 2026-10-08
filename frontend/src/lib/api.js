import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const fetchArticles = (params = {}) =>
  axios.get(`${API}/articles`, { params }).then((r) => r.data.articles);

export const fetchStandings = () =>
  axios.get(`${API}/standings/f1`).then((r) => r.data.standings);

export const fetchTicker = () =>
  axios.get(`${API}/ticker`).then((r) => r.data.items);

export const subscribeNewsletter = (email, consent) =>
  axios.post(`${API}/newsletter/subscribe`, { email, consent });

export const fetchArticle = (slug) =>
  axios.get(`${API}/articles/${slug}`).then((r) => r.data);

export const fetchCalendar = () =>
  axios.get(`${API}/calendar/f1`).then((r) => r.data.events);

export const fetchAuthor = (slug) =>
  axios.get(`${API}/authors/${slug}`).then((r) => r.data);

export const fetchAuthors = () =>
  axios.get(`${API}/authors`).then((r) => r.data.authors);

export const fetchPodcastEpisodes = () =>
  axios.get(`${API}/podcast/episodes`).then((r) => r.data.episodes);
