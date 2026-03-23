import React, { useEffect, useState } from "react";
import { attendanceApi, groupsApi } from "../api/services";
import { Button, Table, PageHeader, Modal, Select, Badge } from "../components/ui";
import { Plus, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function AttendancePage() {
  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedLesson, setSelectedLesson] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [groupStudents, setGroupStudents] = useState([]);
  const [attendanceForm, setAttendanceForm] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    groupsApi.getAll().then((r) => setGroups(r.data ?? [])).catch(() => {});
  }, []);

  const handleGroupChange = async (e) => {
    const v = e.target.value;
    setSelectedGroup(v);
    setSelectedLesson("");
    setData([]);
    if (!v) { setLessons([]); setGroupStudents([]); return; }
    try {
      const [ls, gs] = await Promise.all([
        groupsApi.getLessons(v),
        groupsApi.getStudents(v),
      ]);
      setLessons(ls.data ?? []);
      setGroupStudents(gs.data ?? []);
    } catch { setLessons([]); }
  };

  const handleLessonChange = async (e) => {
    const v = e.target.value;
    setSelectedLesson(v);
    if (!v) { setData([]); return; }
    setLoading(true);
    try {
      const res = await attendanceApi.getByLesson(Number(v));
      setData(res.data ?? []);
    } catch { setData([]); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    const form = groupStudents.map((s) => ({
      studentId: s.id,
      name: s.fullName ?? s.email ?? `ID: ${s.id}`,
      isPresent: true,
      note: "",
    }));
    setAttendanceForm(form);
    setModal(true);
  };

  const handleSave = async () => {
    if (!selectedLesson) { toast.error("Select a lesson"); return; }
    setSaving(true);
    try {
      await Promise.all(
        attendanceForm.map((a) =>
          attendanceApi.create({
            lessonId: Number(selectedLesson),
            studentId: Number(a.studentId),
            isPresent: Boolean(a.isPresent),
          })
        )
      );
      toast.success("Attendance save");
      setModal(false);
      handleLessonChange({ target: { value: selectedLesson } });
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi");
    } finally { setSaving(false); }
  };

  const togglePresent = (studentId) => {
    setAttendanceForm((prev) =>
      prev.map((a) => a.studentId === studentId ? { ...a, isPresent: !a.isPresent } : a)
    );
  };

  const updateNote = (studentId, note) => {
    setAttendanceForm((prev) =>
      prev.map((a) => a.studentId === studentId ? { ...a, note } : a)
    );
  };

  const columns = [
    { label: "#", key: "id", width: 50 },
    {
      label: "Student",
      render: (r) => <span style={{ fontWeight: 500 }}>{r.student?.fullName ?? "—"}</span>,
    },
    {
      label: "Status",
      render: (r) => r.isPresent
        ? <Badge color="green">Active</Badge>
        : <Badge color="red">Inactive</Badge>,
    },
    { label: "Date", render: (r) => r.created_at?.slice(0, 10) },
  ];

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Class attendance management"
        action={
          <Button icon={<Plus size={14} />} onClick={openCreate} disabled={!selectedLesson}>
            Attendance
          </Button>
        }
      />

      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ maxWidth: 280, flex: 1 }}>
          <Select value={selectedGroup} onChange={handleGroupChange}>
            <option value="">Select group...</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </Select>
        </div>
        <div style={{ maxWidth: 280, flex: 1 }}>
          <Select value={selectedLesson} onChange={handleLessonChange} disabled={!selectedGroup}>
            <option value="">Select lesson...</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </Select>
        </div>
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", boxShadow: "var(--shadow)" }}>
        <Table columns={columns} data={data} loading={loading}
          emptyText={selectedLesson ? "No attendance data" : "Select group and lesson"} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Take Attendance" width={520}>
        {attendanceForm.length === 0 ? (
          <p style={{ color: "var(--text3)", fontSize: 13, padding: "12px 0" }}>
            There are no students in the group.
          </p>
        ) : (
          <>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 1fr", gap: 8, paddingBottom: 8, borderBottom: "1px solid var(--border)", marginBottom: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text3)" }}>Student</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text3)", textAlign: "center" }}>Status</span>
            </div>

            {attendanceForm.map((a) => (
              <div key={a.studentId} style={{ display: "grid", gridTemplateColumns: "1fr 90px 1fr", gap: 8, alignItems: "center", padding: "9px 0", borderBottom: "1px solid var(--border)" }}>

               
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>ID: {a.studentId}</div>
                </div>

                
                <button
                  type="button"
                  onClick={() => togglePresent(a.studentId)}
                  style={{
                    background: a.isPresent ? "var(--green-bg)" : "var(--red-bg)",
                    border: `1px solid ${a.isPresent ? "#c0e2cc" : "#f5c6c2"}`,
                    borderRadius: 6,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    color: a.isPresent ? "var(--green)" : "var(--red)",
                    padding: "6px 8px",
                    transition: "all 0.15s",
                    width: "100%",
                  }}
                >
                  {a.isPresent ? <CheckCircle size={13} /> : <XCircle size={13} />}
                  {a.isPresent ? "He came" : "He didn't come"}
                </button>
              </div>
            ))}
          </>
        )}

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
          <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
          <Button loading={saving} onClick={handleSave}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
