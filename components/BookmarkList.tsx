"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export default function BookmarkList({ user }: { user: any }) {
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [url, setUrl] = useState("")
 const [title, setTitle] = useState("")

const addBookmark = async () => {
  if (!url || !title) return

  const { data } = await supabase
    .from("bookmarks")
    .insert([
      {
        url,
        title,
        user_id: user.id,
      },
    ])
    .select()
    .single()

  if (data) {
    setBookmarks((prev) => [data, ...prev])
  }

  setUrl("")
  setTitle("")
}

  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false })

    setBookmarks(data || [])
    setLoading(false)
  }
  
const deleteBookmark = async (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id))
  await supabase.from("bookmarks").delete().eq("id", id)
  }

  useEffect(() => {
    if (user) fetchBookmarks()
  }, [user])

  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel("bookmarks-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => [payload.new as any, ...prev])
          }

          if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== payload.old.id)
            )
          }

          if (payload.eventType === "UPDATE") {
            setBookmarks((prev) =>
              prev.map((b) =>
                b.id === payload.new.id ? payload.new : b
              )
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  if (loading)
    return (
      <div className="text-center text-gray-400 py-6">
        Loading bookmarks...
      </div>
    )

  return (
    
    <div className="mt-8 space-y-4">
        <div className="space-y-4 mb-6">
  <input
    type="text"
    placeholder="Bookmark Title"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    className="w-full border border-gray-300 rounded-xl p-3"
  />

  <input
    type="text"
    placeholder="https://example.com"
    value={url}
    onChange={(e) => setUrl(e.target.value)}
    className="w-full border border-gray-300 rounded-xl p-3"
  />

  <button
    onClick={addBookmark}
    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl"
  >
    Add Bookmark
  </button>
</div>


      <h2 className="text-xl font-semibold text-gray-800">
        Your Bookmarks
      </h2>

      {bookmarks.length === 0 && (
        <div className="text-center text-gray-400 py-6 border border-dashed rounded-xl">
          No bookmarks yet.
        </div>
      )}

      <div className="space-y-3">
        {bookmarks.map((bookmark) => (
          <div
            key={bookmark.id}
            className="bg-gray-50 hover:bg-gray-100 transition
                       p-4 rounded-xl shadow-sm
                       flex justify-between items-center"
          >
            <div className="max-w-[75%]">
              <h3 className="font-semibold text-gray-800 truncate">
                {bookmark.title}
              </h3>

              <a
                href={bookmark.url}
                target="_blank"
                className="text-blue-600 text-sm hover:underline break-all"
              >
                {bookmark.url}
              </a>
            </div>

            <button
              onClick={() => deleteBookmark(bookmark.id)}
               className="bg-red-500 hover:bg-red-600 
             text-white text-sm font-medium 
             px-4 py-2 rounded-lg 
             transition duration-200 shadow-sm"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
