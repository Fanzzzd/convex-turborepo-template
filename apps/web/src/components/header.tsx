import { Link } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { Button } from "./ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "./ui/navigation-menu";
import { UserMenu } from "./user-menu";

export default function Header() {
  const { isAuthenticated, currentUser, can, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div>
      <div className="flex flex-row items-center justify-between px-2 py-1">
        <NavigationMenu>
          <NavigationMenuList>
            {[
              {
                label: "Users",
                to: "/users" as const,
                subject: "users" as const,
              },
              { label: "Todo", to: "/todo" as const, subject: "todo" as const },
            ]
              .filter((item) => can("read", item.subject))
              .map((item) => (
                <NavigationMenuItem key={item.to}>
                  <NavigationMenuLink asChild>
                    <Link to={item.to}>{item.label}</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="flex items-center gap-2">
          {isAuthenticated && currentUser ? (
            <UserMenu user={currentUser} onSignOut={handleSignOut} />
          ) : (
            <Link to="/login">
              <Button variant="default">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
      <hr />
    </div>
  );
}
