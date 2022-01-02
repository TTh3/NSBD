const TagsCakeInsBtn = ({ CakeTags, ACakeTags, setACakeTags }) => {
  return (
    <>
      {CakeTags.map((CTs) => (
        <button
          key={"btn" + CTs}
          onClick={() => {
            if (!ACakeTags.includes(CTs)) {
              setACakeTags((currentTag) => [...currentTag, CTs]);
            }
          }}
        >
          {CTs}
        </button>
      ))}
    </>
  );
};

export default TagsCakeInsBtn;
