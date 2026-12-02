export default function SkillTags({ skills }) {
  if (!skills?.length) return <span className="text-sm text-slate-400">None listed</span>;
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill} className="rounded-full bg-indigo-50 px-3 py-0.5 text-sm capitalize text-indigo-800">
          {skill}
        </li>
      ))}
    </ul>
  );
}
