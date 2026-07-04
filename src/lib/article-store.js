import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getTemplateById } from './default-templates';

const DATA_DIR = path.join(process.cwd(), '.data');
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readArticles() {
  try {
    await ensureDataDir();
    const raw = await fs.readFile(ARTICLES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeArticles(articles) {
  await ensureDataDir();
  await fs.writeFile(ARTICLES_FILE, JSON.stringify(articles, null, 2), 'utf-8');
}

function withTemplateMeta(article) {
  const template = getTemplateById(article.templateId);
  return {
    ...article,
    journal_templates: template
      ? { id: template.id, name: template.name }
      : article.journal_templates || { name: '' },
  };
}

export async function listArticles() {
  const articles = await readArticles();
  return articles
    .map(withTemplateMeta)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getArticleById(id) {
  const articles = await readArticles();
  const article = articles.find((item) => item.id === id);
  return article ? withTemplateMeta(article) : null;
}

export async function createArticle(data) {
  const articles = await readArticles();
  const now = new Date().toISOString();
  const article = withTemplateMeta({
    id: data.id || randomUUID(),
    status: 'PENDING',
    ...data,
    createdAt: now,
    updatedAt: now,
  });

  articles.unshift(article);
  await writeArticles(articles);
  return article;
}

export async function updateArticle(id, updates) {
  const articles = await readArticles();
  const index = articles.findIndex((item) => item.id === id);
  if (index === -1) return null;

  articles[index] = withTemplateMeta({
    ...articles[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  });
  await writeArticles(articles);
  return articles[index];
}
