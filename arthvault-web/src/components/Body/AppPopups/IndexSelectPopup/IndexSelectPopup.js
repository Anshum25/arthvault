import NotRecovered from "../../../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   The lines below were helpers nested inside the IndexSelectPopup component (they use its state:
   allIndices, sortedIndices, loading, and the props max_index / closeIndexPopup). The component body,
   its state declarations and its imports (React hooks, Axios, Alert, GetCookie) were lost.
// [lines missing]
async function GetAllIndices() {
      const response = await fetch(`${REQUEST_BASE_URL}/Indices`);
      const data = await response.json();
      if (data.error) {
        setAllIndices([]);
        return;
      }
      setAllIndices(data.data);
    }
// [lines missing]
function SaveIndices() {
    setLoading(true);
    const access_token = GetCookie("token");

    const index_list = sortedIndices
      .map((c, ind) => {
        return {
          index: c.index,
          order: ind + 1,
        };
      })
      .filter((s, index) => {
        return index < max_index;
      });

    Axios.post(`${REQUEST_BASE_URL}/SaveUserIndices?token=${access_token}`, {
      indexlist: index_list,
    })
      .then((response) => {
        console.log(response.data);
        Alert({
          TitleText: "Success",
          Message: "Configuration saved successfully",
          AutoClose: {
            Active: true,
            Line: true,
            LineColor: "#470985",
            Time: 3,
          },
        });
      })
      .catch((error) => {
        Alert({
          TitleText: "Failure",
          Message: "Something went wrong while saving",
          AutoClose: {
            Active: true,
            Line: true,
            LineColor: "#E51A4B",
            Time: 3,
          },
        });
      })
      .finally(() => {
        closeIndexPopup();
        setLoading(false);
      });
  }
// [lines missing]
function HandleDragStart(e, index) {
    e.dataTransfer.setData("draggedIndex", index);
  }
// [lines missing]
function HandleDragOver(e, index) {
    e.preventDefault();
  }
// [lines missing]
function HandleDrop(e, index) {
    e.preventDefault();
    const draggedIndex = e.dataTransfer.getData("draggedIndex");
    const updated_list = [...sortedIndices];
    const [draggedItem] = updated_list.splice(draggedIndex, 1);
    updated_list.splice(index, 0, draggedItem);

    setSortedIndices([...updated_list]);
  }
// [lines missing]
function HandleMove(direction = "U", index) {
    const new_index = direction === "U" ? index - 1 : index + 1;
    const updated_list = [...sortedIndices];
    [updated_list[index], updated_list[new_index]] = [
      updated_list[new_index],
      updated_list[index],
    ];
    setSortedIndices([...updated_list]);
  }
// [lines missing]
*/
function IndexSelectPopup({ indexOpen, max_index, indices, closeIndexPopup }) { return <NotRecovered name="IndexSelectPopup" />; }

export default IndexSelectPopup;
