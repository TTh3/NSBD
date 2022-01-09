const TagsCakeInsBtn = ({ CakeTags, ACakeTags, setACakeTags }) => {
  return (
    <>
      {
        // eslint-disable-next-line
        CakeTags.sort((a, b) => {
          if (a.toLowerCase() < b.toLowerCase()) return -1;
          if (a.toLowerCase() === b.toLowerCase()) return 0;
          if (a.toLowerCase() > b.toLowerCase()) return 1;
        }).map((CTs) => (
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
        ))
      }
    </>
  );
};

export default TagsCakeInsBtn;
