import { useAuth } from "../ui/AuthProvider";

function Question({ question }) {
  const { user } = useAuth();
  console.log(user);
  return (
    <div>
      <h2>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. labore placeat
        ipsa expedita dolores sint quis?
      </h2>
      <ul>
        <li>abcd</li>
        <li>efgh</li>
        <li>ilkl</li>
        <li>mnop</li>
      </ul>
    </div>
  );
}

export default Question;
