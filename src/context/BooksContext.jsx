import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

const BooksContext = createContext(null);

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [user, setUser] = useState(null);
  const [isPublic, setIsPublicState] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null); setBooks([]); setIsPublicState(false); setLoading(false); return;
    }
    const { data: profile } = await supabase
      .from('profiles').select('full_name,email').eq('id', authUser.id).maybeSingle();
    setUser({ id: authUser.id, name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0], email: authUser.email });
    const [{ data: bookRows, error: booksError }, { data: settings }] = await Promise.all([
      supabase.from('books').select('*').order('created_at', { ascending: false }),
      supabase.from('shelf_settings').select('is_public').eq('user_id', authUser.id).maybeSingle()
    ]);
    if (booksError) console.error('Could not load books:', booksError.message);
    setBooks((bookRows || []).map(row => ({ ...row, cover: row.cover_url || '' })));
    setIsPublicState(Boolean(settings?.is_public));
    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) loadUserData(session?.user || null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) loadUserData(session?.user || null);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [loadUserData]);

  const signIn = async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async ({ name, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email, password, options: { data: { full_name: name } }
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const addBook = async (book) => {
    const payload = {
      user_id: user.id, title: book.title, author: book.author,
      status: book.status || 'Want to Read', rating: Number(book.rating) || 0,
      note: book.note || '', cover_url: book.cover || ''
    };
    const { data, error } = await supabase.from('books').insert(payload).select().single();
    if (error) throw error;
    setBooks(old => [{ ...data, cover: data.cover_url || '' }, ...old]);
  };

  const updateBook = async (book) => {
    const payload = {
      title: book.title, author: book.author, status: book.status,
      rating: Number(book.rating) || 0, note: book.note || '', cover_url: book.cover || ''
    };
    const { data, error } = await supabase.from('books').update(payload).eq('id', book.id).select().single();
    if (error) throw error;
    setBooks(old => old.map(item => item.id === book.id ? { ...data, cover: data.cover_url || '' } : item));
  };

  const deleteBook = async (id) => {
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) throw error;
    setBooks(old => old.filter(book => book.id !== id));
  };

  const setIsPublic = async (value) => {
    if (!user) return;
    const { error } = await supabase.from('shelf_settings').upsert({ user_id: user.id, is_public: value });
    if (error) throw error;
    setIsPublicState(value);
  };

  const saveProfile = async ({ name, email }) => {
    const { error } = await supabase.from('profiles').upsert({ id: user.id, full_name: name, email });
    if (error) throw error;
    setUser(old => ({ ...old, name, email }));
  };

  return <BooksContext.Provider value={{ books, user, setUser, isPublic, setIsPublic, addBook, updateBook, deleteBook, signIn, signUp, signOut, saveProfile, loading }}>
    {children}
  </BooksContext.Provider>;
}
export const useBooks = () => useContext(BooksContext);
