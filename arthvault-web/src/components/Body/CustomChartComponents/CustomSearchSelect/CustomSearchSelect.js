import NotRecovered from "../../../NotRecovered/NotRecovered";
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Body of CustomSearchSelect. Its state (search/focused/selected) and render were
   lost; only this nested handler survived.
    // [lines missing]
    function handleSelect(val) {
        if (hideOnSelect) {
            setSearch('');
            setFocused(false);
        }
        else {
            setSearch(val.name);
            setFocused(false);
        }
        onSelect(val);
        setSelected(true);
    }
    // [lines missing]
*/
function CustomSearchSelect({ title = 'Search Title', placeholder = 'Enter your input', options = [], onSelect = null, showSearch = true, hideOnSelect = false, selectedOption=null }) { return <NotRecovered name="CustomSearchSelect" />; }

export default CustomSearchSelect;
