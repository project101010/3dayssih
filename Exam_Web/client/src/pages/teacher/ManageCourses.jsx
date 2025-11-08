// ManageCourses.jsx
import React, { useEffect, useMemo, useRef, useCallback, useState, useId } from "react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

// ----------------------------
// Constants / Utilities
// ----------------------------
const initialCard = { type: "text", title: "", content: "", file: null };

const FILE_RULES = {
  image: { accept: ["image/*"], maxMB: 10 },
  pdf: { accept: [".pdf", "application/pdf"], maxMB: 25 },
  docx: { accept: [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"], maxMB: 20 },
  ppt: { accept: [".ppt", ".pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"], maxMB: 30 },
  video: { accept: ["video/*"], maxMB: 200 },
  audio: { accept: ["audio/*"], maxMB: 50 },
};

function bytesToMB(bytes) {
  return bytes / (1024 * 1024);
}

const normalizeTitle = (s = "") => s.trim().toLowerCase();

export default function ManageCourses() {

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [savingShare, setSavingShare] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const [course, setCourse] = useState({ id: null, title: "", description: "" });
  const [cards, setCards] = useState([]);
  const [newCard, setNewCard] = useState(initialCard);
  const [classes, setClasses] = useState([]);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [courseLoading, setCourseLoading] = useState(false);

  const LS_SELECTED = "selectedCourseId";

  const classesAbortRef = useRef(null);
  const myCoursesAbortRef = useRef(null);
  const courseAbortRef = useRef(null);
  const isMounted = useRef(true);

  const firstLoadRef = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
      classesAbortRef.current?.abort?.();
      myCoursesAbortRef.current?.abort?.();
      courseAbortRef.current?.abort?.();
    };
  }, []);

  const courseNameId = useId();
  const courseDescId = useId();

  // ----------------------------
  // Fetch classes
  // ----------------------------
  useEffect(() => {
    const ac = new AbortController();
    classesAbortRef.current = ac;

    api
      .get("/class/teacher/classes", { signal: ac.signal })
      .then((res) => {
        if (!isMounted.current) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.classes || [];
        setClasses(list);
      })
      .catch((err) => {
        if (err?.name === "CanceledError") return;
        const status = err?.response?.status;
        if (status === 401 || status === 403) return; // silent on auth/role
        if (!firstLoadRef.current) toast.error("Failed to fetch classes");
      })
      .finally(() => {
        firstLoadRef.current = false;
      });

    return () => ac.abort();
  }, []);

  // ----------------------------
  // Fetch My Courses
  // ----------------------------
  const refreshMyCourses = useCallback(async () => {
    // abort any previous pending my-courses request before starting a new one
    try { myCoursesAbortRef.current?.abort(); } catch (e) { /* ignore */ }
    const ac = new AbortController();
    myCoursesAbortRef.current = ac;

    try {
      setListLoading(true);
      const res = await api.get("/course/mine", { signal: ac.signal });
      if (isMounted.current) {
        const list = Array.isArray(res.data)
          ? res.data
          : (res.data?.data || res.data?.courses || []);
        setMyCourses(list);

        const savedId = localStorage.getItem(LS_SELECTED);
        if (savedId && list.some((x) => x._id === savedId)) {
          refreshCourse(savedId);
        } else if (!course.id && list.length > 0) {
          // Auto-select first course on first load if none selected
          localStorage.setItem(LS_SELECTED, list[0]._id);
          refreshCourse(list[0]._id);
        }
      }
    } catch (err) {
      // Ignore request cancellations (AbortController)
      if (err?.name === "CanceledError") return;
      console.error('GET /course/mine failed', err?.response || err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) return; // silent on auth/role
      if (!firstLoadRef.current) toast.error("Failed to load courses");
    } finally {
      setListLoading(false);
      firstLoadRef.current = false;
    }
  }, []);

  useEffect(() => {
    refreshMyCourses();
  }, [refreshMyCourses]);

  // ----------------------------
  // Fetch course + cards
  // ----------------------------
  const refreshCourse = useCallback(
    async (id = course.id) => {
      if (!id) return;
      // abort any previous pending course fetch
      try { courseAbortRef.current?.abort(); } catch (e) { /* ignore */ }
      const ac = new AbortController();
      courseAbortRef.current = ac;

      try {
        setCourseLoading(true);
        const res = await api.get(`/course/${id}`, { signal: ac.signal });
        const c = res.data?.data;
        if (!isMounted.current) return;

        setCourse({ id: c._id, title: c.title, description: c.description });
        setCards(c.cards || []);
        setSelectedClassIds((c.classAssigned || []).map((x) => x._id || x));
        localStorage.setItem(LS_SELECTED, c._id); // ensure persistence
      } catch (err) {
        if (err?.name === "CanceledError") return;
        toast.error("Failed to fetch course");
      } finally {
        setCourseLoading(false);
      }
    },
    [course.id]
  );

  // ----------------------------
  // Prevent duplicate titles
  // ----------------------------
  const existingTitles = useMemo(
    () => new Set(cards.map((c) => normalizeTitle(c.title))),
    [cards]
  );

  // ----------------------------
  // Create Course
  // ----------------------------
  const handleCreateCourse = async () => {
    if (!course.title.trim()) return toast.error("Course title required");

    setCreating(true);
    try {
      const res = await api.post("/course/create", {
        title: course.title.trim(),
        description: course.description.trim(),
        classAssigned: [],
      });

      const c = res.data?.data;
      // update local state immediately so course appears in sidebar
      setMyCourses((prev) => [c, ...(prev || [])]);
      setCourse({ id: c._id, title: c.title, description: c.description });
      setCards([]);
      localStorage.setItem(LS_SELECTED, c._id);
      // fetch classes (sharing) and ensure course details are loaded
      reloadClasses();
      await refreshCourse(c._id);
      toast.success("✅ Course created");
    } catch {
      toast.error("Failed to create course");
    } finally {
      setCreating(false);
    }
  };

  // ----------------------------
  // Update Course
  // ----------------------------
  const handleUpdateCourse = async () => {
    if (!course.id) return toast.error("No course selected");

    setLoading(true);
    try {
      const res = await api.put(`/course/${course.id}`, {
        title: course.title.trim(),
        description: course.description.trim(),
        classAssigned: selectedClassIds,
      });

      const updated = res.data?.data || res.data || {};
      // update local list to reflect changes immediately
      setMyCourses((prev) => prev.map((x) => (x._id === course.id ? updated : x)));

      toast.success("✅ Course updated");
    } catch {
      toast.error("Failed to update course");
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------
  // Add Card
  // ----------------------------
  const handleCardSave = async () => {
    if (!course.id) return toast.error("Create course first");

    const title = newCard.title.trim();
    if (!title) return toast.error("Card title required");

    if (existingTitles.has(normalizeTitle(title))) {
      return toast.error("Duplicate card title");
    }

    // ✅ Fix: ensure file exists for non-text card
    if (newCard.type !== "text" && !newCard.file) {
      return toast.error("Please upload a file");
    }

    // ✅ File size validation
    if (newCard.file && FILE_RULES[newCard.type]) {
      const sizeMB = bytesToMB(newCard.file.size);
      if (sizeMB > FILE_RULES[newCard.type].maxMB) {
        return toast.error(`Max allowed size: ${FILE_RULES[newCard.type].maxMB}MB`);
      }
    }

    setLoading(true);

    try {
      let fileUrl = "";

      if (newCard.type !== "text") {
        const form = new FormData();
        form.append("file", newCard.file);

        const upload = await api.post("/course/card/upload-file", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        fileUrl = upload.data?.data?.fileUrl;
      }

      const addedRes = await api.post("/course/card/add", {
        courseId: course.id,
        type: newCard.type,
        title,
        content: newCard.content,
        fileUrl,
      });

      const added = addedRes.data?.data;
      // update local cards list so user sees the new card immediately
      setCards((prev) => [...(prev || []), added]);

      toast.success("📌 Card added");
      setNewCard(initialCard); // ✅ Reset content
    } catch {
      toast.error("Failed to add card");
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------
  // Share Course
  // ----------------------------
  const handleShare = async () => {
    setSavingShare(true);
    try {
      const res = await api.patch("/course/share-course", {
        courseId: course.id,
        classIds: selectedClassIds,
      });

      const updated = res.data?.data || {};
      setMyCourses((prev) => prev.map((x) => (x._id === course.id ? updated : x)));
      toast.success("✅ Sharing settings saved");
    } catch {
      toast.error("Failed to save sharing settings");
    } finally {
      setSavingShare(false);
    }
  };

  // ----------------------------
  // Drag / Drop reorder
  // ----------------------------
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const reordered = [...cards];
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);

    setCards(reordered);
    setSavingOrder(true);

    try {
      await api.patch("/course/card/reorder", {
        courseId: course.id,
        orderedCardIds: reordered.map((c) => c._id),
      });
      toast.success("✅ Order Updated");
    } catch {
      toast.error("Failed to update order");
    } finally {
      setSavingOrder(false);
    }
  };

  // ----------------------------
  // Delete card
  // ----------------------------
  const handleDeleteCard = async (id) => {
    if (!window.confirm("Delete this card?")) return;

    try {
      await api.delete(`/course/card/${id}`);
      // remove locally so UI updates immediately
      setCards((prev) => prev.filter((c) => c._id !== id));
      toast.success("🗑️ Card deleted");
    } catch {
      toast.error("Failed to delete card");
    }
  };

  const acceptAttr = FILE_RULES[newCard.type]?.accept.join(",");

  const reloadClasses = async () => {
    try {
      // abort previous classes fetch if any
      try { classesAbortRef.current?.abort(); } catch (e) { /* ignore */ }
      const ac = new AbortController();
      classesAbortRef.current = ac;
      const res = await api.get('/class/teacher/classes', { signal: ac.signal });
      const list = Array.isArray(res.data) ? res.data : res.data?.classes || [];
      setClasses(list);
      toast.success(`Loaded ${list.length} classes`);
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to load classes');
    }
  };

  // --------------------------------------------------------------------------
  //                               UI (Tailwind)
  // --------------------------------------------------------------------------
  return (
    <div className="max-w-[1200px] mx-auto p-4 flex gap-4">

      {/* Sidebar */}
      <aside className="w-80">
        <h3 className="font-bold text-lg mb-2">My Courses</h3>

        <div className="border rounded-lg h-[500px] overflow-y-auto p-3 space-y-2 shadow-sm">
          {myCourses.length === 0 ? (
            <p className="text-gray-500 text-sm">No courses created yet.</p>
          ) : (
            myCourses.map((c) => (
              <div
                key={c._id}
                className={`p-3 border rounded-lg shadow-sm cursor-pointer transition
                  ${course.id === c._id ? "bg-blue-100" : "bg-white"}`}
              >
                <div className="font-semibold">{c.title}</div>
                <p className="text-gray-500 text-sm line-clamp-2">{c.description}</p>

                <div className="flex justify-end gap-2 mt-2">
                  <button
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded"
                    onClick={() => refreshCourse(c._id)}
                  >
                    Select
                  </button>

                  <button
                    disabled={loading}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded"
                    onClick={async () => {
                      if (!window.confirm("Delete this course?")) return;
                      await api.delete(`/course/${c._id}`);
                      toast.success("Course deleted");
                      localStorage.removeItem(LS_SELECTED);
                      refreshMyCourses();
                      setCourse({ id: null, title: "", description: "" });
                      setCards([]);
                      setSelectedClassIds([]);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <button
          onClick={() => {
            setCourse({ id: null, title: "", description: "" });
            setCards([]);
            setSelectedClassIds([]);
            setNewCard(initialCard);
            localStorage.removeItem(LS_SELECTED);
          }}
          className="mt-3 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          + New Course
        </button>
      </aside>

      {/* Main Section */}
      <main className="flex-1 space-y-4">

        {/* Create Course */}
        {!course.id && (
          <section className="bg-white shadow p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Create Course</h3>

            <input
              className="w-full border rounded p-2 mb-2"
              placeholder="Course Name"
              value={course.title}
              onChange={(e) => setCourse({ ...course, title: e.target.value })}
            />
            <textarea
              className="w-full border rounded p-2 mb-2"
              placeholder="Description"
              rows={3}
              value={course.description}
              onChange={(e) => setCourse({ ...course, description: e.target.value })}
            />
            <button
              onClick={handleCreateCourse}
              disabled={creating}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              {creating ? "Creating..." : "Create Course"}
            </button>
          </section>
        )}

        {/* Course Details */}
        {course.id && (
          <section className="bg-white shadow p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Course Details</h3>

            <input
              className="w-full border rounded p-2 mb-2"
              placeholder="Course Name"
              value={course.title}
              onChange={(e) => setCourse({ ...course, title: e.target.value })}
            />
            <textarea
              className="w-full border rounded p-2 mb-2"
              placeholder="Description"
              rows={3}
              value={course.description}
              onChange={(e) => setCourse({ ...course, description: e.target.value })}
            />

            <button
              onClick={handleUpdateCourse}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Save Course
            </button>
          </section>
        )}

        {/* Share */}
        {course.id && (
          <section className="bg-white shadow p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Share to Classes</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>{classes.length} classes</span>
                <button onClick={reloadClasses} className="px-2 py-1 border rounded hover:bg-gray-50">Refresh</button>
              </div>
            </div>

            <select
              multiple
              className="border p-2 rounded h-28 w-80"
              value={selectedClassIds}
              onChange={(e) => setSelectedClassIds([...e.target.selectedOptions].map((o) => o.value))}
            >
              {classes.map((cl) => (
                <option key={cl._id} value={cl._id}>
                  {cl.title}
                </option>
              ))}
            </select>

            <button
              onClick={handleShare}
              disabled={savingShare}
              className="mt-3 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
            >
              Save Sharing
            </button>
          </section>
        )}

        {/* Add Card */}
        {course.id && (
          <section className="bg-white shadow p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Add Card</h3>

            <select
              className="border rounded p-2 mb-2"
              value={newCard.type}
              onChange={(e) => setNewCard({ ...newCard, type: e.target.value })}
            >
              <option value="text">Text</option>
              <option value="image">Image</option>
              <option value="pdf">PDF</option>
              <option value="docx">Docx</option>
              <option value="ppt">PPT</option>
              <option value="video">Video</option>
              <option value="audio">Audio</option>
            </select>

            <input
              className="w-full border rounded p-2 mb-2"
              placeholder="Card Title"
              value={newCard.title}
              onChange={(e) => setNewCard({ ...newCard, title: e.target.value })}
            />

            {newCard.type !== "text" && (
              <input
                type="file"
                className="border rounded p-2"
                accept={acceptAttr}
                onChange={(e) => setNewCard({ ...newCard, file: e.target.files[0] })}
              />
            )}

            {newCard.type === "text" && (
              <textarea
                className="w-full border rounded p-2 mt-2"
                placeholder="Content"
                rows={3}
                value={newCard.content}
                onChange={(e) => setNewCard({ ...newCard, content: e.target.value })}
              />
            )}

            <button
              className="mt-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              onClick={handleCardSave}
            >
              Save Card
            </button>
          </section>
        )}

        {/* Cards List */}
        {course.id && (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="cards">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                  {cards.map((c, index) => (
                    <Draggable key={c._id} draggableId={c._id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="p-4 bg-white border rounded-lg shadow flex justify-between items-start"
                        >
                          <div>
                            <h4 className="font-semibold">{c.title}</h4>
                            {c.type === "text" && <p className="text-gray-600">{c.content}</p>}
                            {c.fileUrl && (
                              <a className="text-blue-600 underline" href={c.fileUrl} target="_blank" rel="noreferrer">
                                View file
                              </a>
                            )}
                          </div>

                          <button
                            onClick={() => handleDeleteCard(c._id)}
                            className="text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}

      </main>
    </div>
  );
}
