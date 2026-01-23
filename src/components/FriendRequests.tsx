import { useEffect, useState } from "react"
import { useApp } from "../context/AppContext"
import { supabase } from "../lib/supabase"
import { toast } from "sonner"
import { CheckCircle, XCircle, Mail } from "lucide-react"

export const FriendRequests = () => {
  const { currentUser } = useApp()
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!currentUser) return
    fetchRequests()

    // Subscribe to new requests
    const channel = supabase
      .channel(`requests:${currentUser.id}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "peer_connections",
        filter: `receiver_id=eq.${currentUser.id}`,
      }, () => {
        fetchRequests()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser?.id])

  const fetchRequests = async () => {
    if (!currentUser) return

    try {
      const { data, error } = await supabase
        .from("peer_connections")
        .select("*, users!requester_id(id, username, avatar)")
        .eq("receiver_id", currentUser.id)
        .eq("status", "pending")

      if (error) throw error
      setRequests(data || [])
    } catch (error: any) {
      console.error("Error fetching requests:", error)
    }
  }

  const acceptRequest = async (id: string, requesterId: string, requesterName: string) => {
    setLoading(true)
    try {
      const { error: updateError } = await supabase
        .from("peer_connections")
        .update({ status: "accepted" })
        .eq("id", id)

      if (updateError) throw updateError

      // Notify requester
      await supabase.from("notifications").insert({
        user_id: requesterId,
        type: "friend_accepted",
        title: "Friend Request Accepted",
        message: `${currentUser?.username} accepted your friend request`,
        read: false,
        timestamp: new Date().toISOString(),
      })

      toast.success(`You are now friends with ${requesterName}!`)
      await fetchRequests()
    } catch (error: any) {
      toast.error(error.message || "Failed to accept request")
    } finally {
      setLoading(false)
    }
  }

  const rejectRequest = async (id: string) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from("peer_connections")
        .delete()
        .eq("id", id)

      if (error) throw error
      toast.success("Request rejected")
      await fetchRequests()
    } catch (error: any) {
      toast.error(error.message || "Failed to reject request")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
        <Mail className="w-5 h-5 text-purple-600" />
        Friend Requests ({requests.length})
      </h2>

      {requests.length === 0 && (
        <p className="text-gray-500 text-center py-4">No pending requests</p>
      )}

      <div className="space-y-3">
        {requests.map((req) => (
          <div
            key={req.id}
            className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200"
          >
            <div className="flex items-center gap-3 flex-1">
              {req.users?.avatar && (
                <img
                  src={req.users.avatar}
                  alt={req.users.username}
                  className="w-8 h-8 rounded-full"
                />
              )}
              <span className="font-medium">@{req.users?.username || "Unknown"}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  acceptRequest(req.id, req.requester_id, req.users?.username)
                }
                disabled={loading}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                Accept
              </button>
              <button
                onClick={() => rejectRequest(req.id)}
                disabled={loading}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
