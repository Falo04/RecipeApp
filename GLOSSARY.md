# RecipeApp

A shared recipe collection: users write recipes, tag them, and list the ingredients each one needs.

## Language

### Recipes

**Recipe**:
A dish written down with a name, a description, its recipe ingredients, its steps and its tags.
_Avoid_: dish, meal

**Ingredient**:
A named foodstuff ("tomato") that any number of recipes can use. Recipes are filtered by ingredients.
_Avoid_: food, item

**Recipe ingredient**:
An ingredient with an amount and a unit inside one recipe ("200 g tomato").
_Avoid_: ingredient line, item, entry

**Step**:
One numbered instruction in a recipe's preparation.
_Avoid_: instruction, direction

**Tag**:
A coloured label used to group recipes ("vegetarian", "quick").
_Avoid_: category, label

### Sync

**Data change**:
A notice that one kind of data (recipes, tags or ingredients) changed, without naming which record. The server sends one to every connected client after a write is committed.
_Avoid_: event, update, invalidation, websocket message
